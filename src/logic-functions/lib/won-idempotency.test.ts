import { describe, expect, it, vi } from 'vitest';

import {
  claimOpportunityConcern,
  createChildrenOnce,
  releaseOpportunityConcern,
  WON_CLAIM_LEASE_MS,
} from 'src/logic-functions/lib/won-idempotency';

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('createChildrenOnce', () => {
  it('skips without claiming when live children already exist', async () => {
    const claim = vi.fn(async () => true);
    const create = vi.fn(async () => 4);
    const release = vi.fn(async () => {});

    const out = await createChildrenOnce({
      countLive: async () => 4,
      claim,
      release,
      create,
    });

    expect(out).toEqual({ skipped: expect.stringContaining('exist') });
    expect(claim).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();
  });

  it('skips (and does not release) when the claim is lost to a concurrent run', async () => {
    const create = vi.fn(async () => 4);
    const release = vi.fn(async () => {});

    const out = await createChildrenOnce({
      countLive: async () => 0,
      claim: async () => false,
      release,
      create,
    });

    expect(out).toEqual({ skipped: expect.stringContaining('another') });
    expect(create).not.toHaveBeenCalled();
    // Losing the claim means another run owns it — we must not release its claim.
    expect(release).not.toHaveBeenCalled();
  });

  it('rechecks after winning the claim and skips if children appeared in the window', async () => {
    let calls = 0;
    // 0 before the claim, >0 after — models a winner that finished + released
    // between this run's first check and its claim.
    const countLive = async () => (calls++ === 0 ? 0 : 7);
    const create = vi.fn(async () => 7);
    const release = vi.fn(async () => {});

    const out = await createChildrenOnce({
      countLive,
      claim: async () => true,
      release,
      create,
    });

    expect(out).toEqual({ skipped: expect.stringContaining('concurrently') });
    expect(create).not.toHaveBeenCalled();
    expect(release).toHaveBeenCalledOnce();
  });

  it('creates exactly one set when it wins the claim with no existing children', async () => {
    const release = vi.fn(async () => {});
    const create = vi.fn(async () => 4);

    const out = await createChildrenOnce({
      countLive: async () => 0,
      claim: async () => true,
      release,
      create,
    });

    expect(out).toEqual({ created: 4 });
    expect(create).toHaveBeenCalledOnce();
    expect(release).toHaveBeenCalledOnce();
  });

  it('releases the claim even when create throws', async () => {
    const release = vi.fn(async () => {});
    const boom = new Error('create blew up');

    await expect(
      createChildrenOnce({
        countLive: async () => 0,
        claim: async () => true,
        release,
        create: async () => {
          throw boom;
        },
      }),
    ).rejects.toBe(boom);

    expect(release).toHaveBeenCalledOnce();
  });

  it('double fire: two concurrent runs create only one set', async () => {
    // A tiny world that models the DB: an atomic claim (check-and-set with no
    // await between check and set) and a children counter.
    const world = { claimed: false, children: 0 };
    const SET = 4;
    let creates = 0;

    const run = () =>
      createChildrenOnce({
        countLive: async () => {
          await tick();
          return world.children;
        },
        claim: async () => {
          await tick();
          if (world.claimed) return false; // atomic: no await between check and set
          world.claimed = true;
          return true;
        },
        release: async () => {
          await tick();
          world.claimed = false;
        },
        create: async () => {
          creates += 1;
          await tick();
          world.children += SET;
          return SET;
        },
      });

    const [a, b] = await Promise.all([run(), run()]);

    expect(world.children).toBe(SET); // one set, not two
    expect(creates).toBe(1);
    const outcomes = [a, b];
    expect(outcomes).toContainEqual({ created: SET });
    expect(outcomes.some((o) => 'skipped' in o)).toBe(true);
    expect(world.claimed).toBe(false); // released
  });
});

function captureClient(response: unknown) {
  const calls: any[] = [];
  const client = {
    mutation: async (req: any) => {
      calls.push(req);
      return response;
    },
  };
  return { client, calls };
}

describe('claimOpportunityConcern', () => {
  it('builds an atomic CAS: id match AND (field IS NULL OR field older than the lease)', async () => {
    const now = 1_700_000_000_000;
    const { client, calls } = captureClient({ updateOpportunities: [{ id: 'opp1' }] });

    const won = await claimOpportunityConcern(client as any, 'opp1', 'milestonesClaimedAt', { now });

    expect(won).toBe(true);
    const args = calls[0].updateOpportunities.__args;
    expect(args.data).toEqual({ milestonesClaimedAt: new Date(now).toISOString() });
    expect(args.filter.id).toEqual({ eq: 'opp1' });
    expect(args.filter.or).toEqual([
      { milestonesClaimedAt: { is: 'NULL' } },
      { milestonesClaimedAt: { lt: new Date(now - WON_CLAIM_LEASE_MS).toISOString() } },
    ]);
  });

  it('reports the claim lost when no row was updated', async () => {
    const { client } = captureClient({ updateOpportunities: [] });
    const won = await claimOpportunityConcern(client as any, 'opp1', 'planClaimedAt', {});
    expect(won).toBe(false);
  });
});

describe('releaseOpportunityConcern', () => {
  it('clears the claim field for the opportunity', async () => {
    const { client, calls } = captureClient({ updateOpportunities: [{ id: 'opp1' }] });

    await releaseOpportunityConcern(client as any, 'opp1', 'milestonesClaimedAt');

    const args = calls[0].updateOpportunities.__args;
    expect(args.data).toEqual({ milestonesClaimedAt: null });
    expect(args.filter.id).toEqual({ eq: 'opp1' });
  });
});
