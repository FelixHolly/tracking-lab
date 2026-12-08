import { Locator, Page } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { HOSTS, expect, test } from './fixtures';
import { follow, startTrip } from './trip';

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

async function runBoth(page: Page): Promise<void> {
  await page.goto('/en/');
  await page
    .getByRole('button', { name: 'Show me what this site can see' })
    .click();
  await expect(runner(page)).toHaveAttribute('data-outcome', 'exposed');
  await page.goto('/en/lab/etag');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await expect(runner(page)).toHaveAttribute('data-outcome', /.+/);
}

const etagToken = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const entries = JSON.parse(sessionStorage.getItem('dossier') ?? '[]') as {
      techniqueId: string;
      state: Record<string, string>;
    }[];
    return (
      entries.find((entry) => entry.techniqueId === 'etag')?.state['token'] ??
      ''
    );
  });

test('the dossier fills as experiments run', async ({ page }) => {
  await runBoth(page);
  await page.getByRole('link', { name: /Your dossier/ }).click();
  await expect(page).toHaveURL(/\/en\/dossier$/);
  await expect(page.locator('.dossier-count')).toHaveText('2');
  await expect(page.locator('.lead')).toContainText('after 2 of 8 experiments');
  await expect(page.locator('.folder')).toContainText('IP address');
  await expect(page.locator('.folder')).toContainText(
    /Cache number|Cache copy not reused/,
  );
});

test('the dossier survives a reload and a language switch', async ({
  page,
}) => {
  await runBoth(page);
  await page.goto('/en/dossier');
  await page.reload();
  await expect(page.locator('.dossier-count')).toHaveText('2');
  await page.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de\/dossier$/);
  await expect(page.locator('.folder')).toContainText('IP-Adresse');
  await expect(page.locator('.dossier-count')).toHaveText('2');
});

test('forget everything empties the browser and the server', async ({
  page,
  request,
}, testInfo) => {
  await runBoth(page);
  const token = await etagToken(page);
  expect(token).toMatch(/^[A-Za-z0-9_-]{22}$/);
  const sightings = `${HOSTS.lab}/api/experiments/etag/sightings?token=${token}`;
  expect((await request.get(sightings)).status()).toBe(200);

  await page.goto('/en/dossier');
  await page.getByRole('button', { name: 'Forget everything now' }).click();
  await expect(page.getByText('Everything is forgotten.')).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.length + localStorage.length),
  ).toBe(0);
  expect((await request.get(sightings)).status()).toBe(404);

  await page.goto('/en/lab/etag');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  const expected = expectedOutcome(testInfo.project.name, 'etag');
  await expect(runner(page)).toHaveAttribute('data-outcome', expected);
  await expect(page.locator('.headline')).toContainText(
    expected === 'exposed' ? '2 times' : /.+/,
  );
});

test('forget everything still clears the browser when the server is down', async ({
  page,
  context,
}) => {
  await runBoth(page);
  await page.goto('/en/dossier');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Forget everything now' }).click();
  await expect(
    page.getByText(
      'Removed from this browser. Our server could not be reached',
    ),
  ).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  await context.setOffline(false);
});

test('the dossier names the trip and what the browser stopped', async ({
  page,
}, testInfo) => {
  await startTrip(page, 'link-decoration');
  await follow(page, '#to-shop', 'link-decoration');
  await follow(page, '#to-lab', 'link-decoration');
  await expect(runner(page)).toHaveAttribute('data-outcome', 'exposed');
  await startTrip(page, 'third-party-cookie');
  await follow(page, '#to-shop', 'third-party-cookie');
  await follow(page, '#to-lab', 'third-party-cookie');
  const cookieTrip = expectedOutcome(
    testInfo.project.name,
    'third-party-cookie',
  );
  await expect(runner(page)).toHaveAttribute('data-outcome', cookieTrip);

  await page.goto('/en/dossier');
  await expect(page.locator('.lead')).toContainText('after 2 of 8 experiments');
  const folder = page.locator('.folder');
  await expect(
    folder.getByRole('heading', { name: 'Where you have been' }),
  ).toBeVisible();
  await expect(folder).toContainText(
    'Demo news site, then demo shop (by link)',
  );
  await expect(folder).toContainText(
    cookieTrip === 'exposed'
      ? 'Demo news site, then demo shop (by cookie)'
      : 'Third-party cookie: not accepted',
  );
  await folder.getByRole('link', { name: 'From step 5' }).click();
  await expect(page).toHaveURL(/\/en\/lab\/link-decoration$/);
});

test('forget everything leaves nothing in the browser and names the demo cookies', async ({
  page,
  context,
}) => {
  await page.goto('/en/lab/first-party-storage');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await expect(runner(page)).toHaveAttribute('data-outcome', 'exposed');
  await startTrip(page, 'link-decoration');
  await follow(page, '#to-shop', 'link-decoration');
  await follow(page, '#to-lab', 'link-decoration');
  await expect(runner(page)).toHaveAttribute('data-outcome', /.+/);

  await page.getByRole('button', { name: 'Forget everything now' }).click();
  await expect(
    page.getByText(
      'Everything is forgotten. Cookies from the demo sites mean nothing now and expire within the hour.',
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.length + localStorage.length),
  ).toBe(0);
  expect(
    await context.cookies([
      `${HOSTS.lab}/`,
      `${HOSTS.lab}/api/experiments/first-party-storage/visits`,
    ]),
  ).toEqual([]);
});
