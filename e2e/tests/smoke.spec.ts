import { test, expect, Page } from '@playwright/test';

/**
 * Phase-1 smoke suite — verifies the Lakhi CRM responds as expected as the
 * Owner/Admin: login works, every built object + dashboard is in the nav, key
 * pages render with data, and the dashboards load.
 */

// All nav entries the Phase-1 build should expose (standard + Lakhi-specific).
const NAV_ITEMS = [
  'Companies', 'People', 'Properties', 'Opportunities', 'Call Logs', 'Tasks',
  'Call Policies', 'Notes', 'Rate Card', 'Dashboards', 'Packages', 'Site Visits',
  'Quotes', 'Milestone Templates', 'GST Settings', 'Tax Invoices',
  'Payments Received', 'Vendors', 'Vendor Bills', 'Payment Milestones',
  'Project Plan Templates', 'Goals', 'KPI Snapshots', 'Ad Spend',
  'Message Templates', 'Owner dashboard', 'Sales dashboard',
  'Projects dashboard', 'Accounts dashboard',
];

async function notLoggedOut(page: Page) {
  expect(page.url()).not.toMatch(/\/welcome|\/sign|\/verify/);
}

test('app is up and the People view loads with imported data', async ({ page }) => {
  await page.goto('/objects/people');
  await expect(page.getByText('All People')).toBeVisible();
  await notLoggedOut(page);
  // record count badge next to the view name, e.g. "5,336"
  const count = page.locator('text=/\\b\\d[\\d,]{2,}\\b/').first();
  await expect(count).toBeVisible();
});

test('the Lakhi Pipeline (Opportunities) loads', async ({ page }) => {
  await page.goto('/objects/opportunities');
  await expect(page.getByText('Lakhi Pipeline')).toBeVisible();
  // pipeline stage columns
  await expect(page.getByText('Cold call', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('Qualified', { exact: false }).first()).toBeVisible();
  await notLoggedOut(page);
});

test('every built object and dashboard is present in the navigation', async ({ page }) => {
  await page.goto('/objects/people');
  for (const item of NAV_ITEMS) {
    await expect(
      page.getByRole('link', { name: item, exact: false }).first(),
      `nav item "${item}" should be present`,
    ).toBeVisible();
  }
});

test('representative object pages open and render', async ({ page }) => {
  await page.goto('/objects/people');
  const objects = ['Tax Invoices', 'Rate Card', 'Vendors', 'Goals', 'Quotes', 'GST Settings'];
  for (const name of objects) {
    await page.getByRole('link', { name, exact: false }).first().click();
    await expect(page, `opening "${name}" should route to an object page`).toHaveURL(/\/objects\//, { timeout: 20_000 });
    // every object list/board view shows the Filter/Sort toolbar once loaded
    await expect(page.getByText('Sort', { exact: true }).first(),
      `"${name}" view toolbar should render`).toBeVisible({ timeout: 20_000 });
    await notLoggedOut(page);
  }
});

test('Owner dashboard renders its KPI tiles', async ({ page }) => {
  await page.goto('/objects/people');
  await page.getByRole('link', { name: 'Owner dashboard', exact: false }).first().click();
  await expect(page.getByText('Open opportunities')).toBeVisible();
  await expect(page.getByText('Total leads')).toBeVisible();
  await expect(page.getByText('Leads by source')).toBeVisible();
  await notLoggedOut(page);
});

test('Settings → Roles shows the five Lakhi roles', async ({ page }) => {
  await page.goto('/settings/members');
  await page.getByRole('link', { name: 'Roles', exact: true }).click();
  await expect(page.getByText('All roles')).toBeVisible({ timeout: 20_000 });
  for (const role of ['Owner / Admin', 'Sales Caller', 'Designer', 'Project Manager', 'Accounts']) {
    await expect(page.getByText(role, { exact: false }).first(),
      `role "${role}" should be listed`).toBeVisible({ timeout: 20_000 });
  }
});
