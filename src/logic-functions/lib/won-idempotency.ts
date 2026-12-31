/**
 * Shared idempotency guard for the Won-triggered automations
 * (create-milestones-on-won, auto-plan-on-won).
 *
 * The problem: both handlers used a check-then-act guard (count the children, or
 * read a "done" flag, then create). Two Won-ish `updated` events a few seconds
 * apart (drag to Won, then enter/correct the won value) run ~concurrently; both
 * reads see "nothing yet" and both create a full set → duplicated milestones/tasks.
 *
 * The fix is a durable guard plus an ATOMIC claim:
 *   1. countLive() > 0  → skip        (durable guard; also gives the repair
 *                                       semantics — a full delete drops the count
 *                                       to 0 so a re-Won re-creates, while a
 *                                       partial delete leaves count > 0 so nothing
 *                                       is re-created)
 *   2. claim()          → false ⇒ another run owns the create right now → skip
 *   3. re-check countLive() UNDER the claim → closes the window where a slow run
 *      passed step 1 before the winner finished and released the claim
 *   4. create(); always release() afterwards (success or failure)
 *
 * A plain DB unique constraint cannot be used here: app-defined indexes in Twenty
 * are not partial on `deletedAt`, so a unique key on a stable (opportunity, line)
 * identity would count soft-deleted rows and permanently block the re-Won repair
 * path. The claim is implemented with an atomic compare-and-set on the Opportunity
 * (claimOpportunityConcern below).
 *
 * Pure orchestration — all I/O is injected, so the interleaving is unit-testable.
 */

export type WonConcernOutcome = { created: number } | { skipped: string };

export interface WonConcernDeps {
  /** Count LIVE (non-soft-deleted) children of this concern for the opportunity. */
  countLive: () => Promise<number>;
  /** Atomically claim the create. `true` ⇒ this run won the claim. */
  claim: () => Promise<boolean>;
  /** Release the claim. Called after a WON claim, on success or failure. */
  release: () => Promise<void>;
  /** Create the children; returns how many were created. Only the winner runs this. */
  create: () => Promise<number>;
}

export async function createChildrenOnce(deps: WonConcernDeps): Promise<WonConcernOutcome> {
  if ((await deps.countLive()) > 0) {
    return { skipped: 'children already exist' };
  }

  const won = await deps.claim();
  if (!won) {
    // Another run holds the claim — it will create the children. Do not release
    // a claim this run does not own.
    return { skipped: 'another run is creating the children' };
  }

  try {
    // Re-check under the claim: a winner may have created and released between
    // this run's first count and its claim.
    if ((await deps.countLive()) > 0) {
      return { skipped: 'children were created concurrently' };
    }
    const created = await deps.create();
    return { created };
  } finally {
    await deps.release();
  }
}

/* -------------------------------------------------------------------------- */
/* Atomic claim primitive (compare-and-set on the Opportunity)                */
/* -------------------------------------------------------------------------- */

/**
 * How long a claim is honoured before it is considered stale and can be re-taken.
 * This is infrastructure plumbing (a lock lease), NOT a business rule: normal
 * creation finishes in well under a second, so the lease only ever matters if a
 * worker is hard-killed between claiming and releasing — the next Won event then
 * re-claims after the lease and completes the create. Kept short so recovery is
 * quick; long enough to never interrupt a healthy run.
 */
export const WON_CLAIM_LEASE_MS = 2 * 60 * 1000;

/** Twenty filter `is` enum value for "field IS NULL". */
const FILTER_IS_NULL = 'NULL';

/** The minimal mutating client surface the claim/release helpers need. */
export type WonClaimClient = { mutation: (request: unknown) => Promise<any> };

/**
 * Atomically claim the create for one concern on an opportunity, by setting a
 * timestamp claim field only if it is currently unset OR older than the lease.
 *
 * Implemented as `updateOpportunities(filter, data)`, which Twenty compiles to a
 * single `UPDATE … SET … WHERE <filter> RETURNING …` and returns only the rows the
 * UPDATE actually changed. Under READ COMMITTED with row locking, two concurrent
 * claims leave exactly one winner (one returned row); the loser gets none.
 *
 * Returns true iff this run won the claim.
 */
export async function claimOpportunityConcern(
  client: WonClaimClient,
  opportunityId: string,
  claimField: string,
  opts: { leaseMs?: number; now?: number } = {},
): Promise<boolean> {
  const now = opts.now ?? Date.now();
  const leaseMs = opts.leaseMs ?? WON_CLAIM_LEASE_MS;
  const staleBefore = new Date(now - leaseMs).toISOString();

  const res = await client.mutation({
    updateOpportunities: {
      __args: {
        data: { [claimField]: new Date(now).toISOString() },
        filter: {
          id: { eq: opportunityId },
          or: [{ [claimField]: { is: FILTER_IS_NULL } }, { [claimField]: { lt: staleBefore } }],
        },
      },
      id: true,
    },
  });

  return (res?.updateOpportunities?.length ?? 0) === 1;
}

/** Release a previously won claim by clearing its timestamp field. */
export async function releaseOpportunityConcern(
  client: WonClaimClient,
  opportunityId: string,
  claimField: string,
): Promise<void> {
  await client.mutation({
    updateOpportunities: {
      __args: {
        data: { [claimField]: null },
        filter: { id: { eq: opportunityId } },
      },
      id: true,
    },
  });
}
