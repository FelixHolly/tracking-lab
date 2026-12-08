import { Locator, Page } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { HOSTS, expect, test } from './fixtures';
import { follow, startTrip } from './trip';

const TECHNIQUE = 'third-party-cookie';
const SEEN = `${HOSTS.tracker}/third-party-cookie/seen.gif`;

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

const HEADLINES: Record<string, string> = {
  exposed:
    'Followed. The tracker saw the same cookie on the news site and on the shop.',
  protected: "Your browser did not return the tracker's cookie on either site.",
};

const article = (runId: string): string =>
  `${HOSTS.news}/article?technique=${TECHNIQUE}&run=${runId}&lang=en`;

test('the trip ends in the expected outcome', async ({ page }, testInfo) => {
  await startTrip(page, TECHNIQUE);
  await expect(
    page.getByText(
      'Stop 1 of 2. It loads our demo tracker with this one line:',
    ),
  ).toBeVisible();
  await expect(page.locator('.demo code')).toHaveText(
    `<script src="${HOSTS.tracker}/third-party-cookie.js"></script>`,
  );
  await follow(page, '#to-shop', TECHNIQUE);
  await expect(page.getByText('Stop 2 of 2.')).toBeVisible();
  await follow(page, '#to-lab', TECHNIQUE);

  const expected = expectedOutcome(testInfo.project.name, TECHNIQUE);
  await expect(runner(page)).toHaveAttribute('data-outcome', expected);
  await expect(page).toHaveURL(/\/en\/lab\/third-party-cookie$/);
  await expect(page.locator('.headline')).toHaveText(HEADLINES[expected]);
  await expect(page.locator('.dossier-count')).toHaveText('1');
  expect(
    await page.evaluate(() => sessionStorage.getItem('held-runs')),
  ).toBeNull();
});

test('the trip works in German', async ({ page }) => {
  await startTrip(page, TECHNIQUE, 'de');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByText('Halt 1 von 2.')).toBeVisible();
  await follow(page, '#to-shop', TECHNIQUE);
  await expect(page.getByText('Halt 2 von 2.')).toBeVisible();
  await follow(page, '#to-lab', TECHNIQUE);
  await expect(page).toHaveURL(/\/de\/lab\/third-party-cookie$/);
  await expect(runner(page)).toHaveAttribute('data-outcome', /.+/);
  await expect(page.locator('.headline')).toContainText(
    /^(Verfolgt\.|Dein Browser hat das Cookie des Trackers)/,
  );
});

test('a run in the address that this tab did not start does nothing', async ({
  page,
}) => {
  const apiPaths: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith('/api/')) {
      apiPaths.push(pathname);
    }
  });
  await page.goto('/en/lab/third-party-cookie?run=k3f9Qw2LxT0aBc8dEfGhIj');
  await expect(page).toHaveURL(/\/en\/lab\/third-party-cookie$/);
  await expect(
    page.getByRole('button', { name: 'Run this on my browser' }),
  ).toBeEnabled();
  await expect(runner(page)).not.toHaveAttribute('data-outcome', /.*/);
  expect(apiPaths).toEqual([]);
});

test('an abandoned trip does not count and is taken along', async ({
  page,
  request,
}) => {
  const abandoned = await startTrip(page, TECHNIQUE);
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/lab\/third-party-cookie$/);
  await expect(runner(page)).not.toHaveAttribute('data-outcome', /.*/);
  await expect(page.locator('.earlier')).toHaveCount(0);
  await expect(page.locator('.dossier-count')).toHaveCount(0);
  expect((await request.get(article(abandoned))).status()).toBe(200);

  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await page.waitForURL(/\/article\?/);
  const fresh = new URL(page.url()).searchParams.get('run');
  expect(fresh).not.toBe(abandoned);
  expect((await request.get(article(abandoned))).status()).toBe(404);
});

test('forgetting during a trip takes the run off the server', async ({
  page,
  request,
}) => {
  const runId = await startTrip(page, TECHNIQUE);
  await page.goBack();
  await page.getByRole('button', { name: 'Forget everything now' }).click();
  await expect(page.getByText('Everything is forgotten.')).toBeVisible();
  expect((await request.get(article(runId))).status()).toBe(404);
  expect(
    await page.evaluate(() => sessionStorage.length + localStorage.length),
  ).toBe(0);
});

test('a blocked tracker reads as stopped', async ({ page, context }) => {
  await context.route(`${HOSTS.tracker}/**`, (route) => route.abort());
  await startTrip(page, TECHNIQUE, 'en', false);
  await follow(page, '#to-shop', TECHNIQUE, false);
  await follow(page, '#to-lab', TECHNIQUE);
  await expect(runner(page)).toHaveAttribute('data-outcome', 'protected');
  await expect(page.locator('.headline')).toHaveText(
    'The tracker never loaded on either site.',
  );
});

test('a visitor who does not wait gets the true result or none, never an error', async ({
  page,
}, testInfo) => {
  await startTrip(page, TECHNIQUE, 'en', false);
  await follow(page, '#to-shop', TECHNIQUE, false);
  await follow(page, '#to-lab', TECHNIQUE);
  const expected = expectedOutcome(testInfo.project.name, TECHNIQUE);
  await expect(runner(page)).toHaveAttribute(
    'data-outcome',
    new RegExp(`^(inconclusive|protected|${expected})$`),
  );
  // Too fast to tell must never read as "a different cookie on each site".
  await expect(page.locator('.headline')).toHaveText(
    new RegExp(
      `^(The trip did not give a clear result\\.|The tracker never loaded on either site\\.|${HEADLINES[expected].replace(/[.']/g, '.')})$`,
    ),
  );
});

test('the publisher pages and the tracker are inert without a live run', async ({
  page,
  request,
}) => {
  const unknown = 'k3f9Qw2LxT0aBc8dEfGhIj';
  for (const url of [
    article(unknown),
    `${HOSTS.shop}/product?technique=${TECHNIQUE}&run=${unknown}&lang=en`,
    `${HOSTS.news}/article`,
  ]) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(404);
    expect(await response.text(), url).not.toContain('<script');
    expect(response.headers()['set-cookie'], url).toBeUndefined();
  }
  const forUnknown = await request.get(`${SEEN}?run=${unknown}&n=1`, {
    headers: { Referer: `${HOSTS.news}/` },
  });
  expect(forUnknown.status()).toBe(200);
  expect(forUnknown.headers()['set-cookie']).toBeUndefined();

  const live = await startTrip(page, TECHNIQUE);
  for (const referer of [undefined, `${HOSTS.lab}/`, 'https://example.org/']) {
    const response = await request.get(`${SEEN}?run=${live}&n=9`, {
      headers: referer ? { Referer: referer } : {},
    });
    expect(response.status(), String(referer)).toBe(200);
    expect(response.headers()['set-cookie'], String(referer)).toBeUndefined();
  }
});

test("the tracker's cookie is scoped and short-lived", async ({
  page,
  context,
}) => {
  await startTrip(page, TECHNIQUE);
  const cookies = await context.cookies(SEEN);
  test.skip(cookies.length === 0, 'this engine did not keep the cookie');
  expect(cookies).toHaveLength(1);
  expect(cookies[0]).toMatchObject({
    name: 'tracker_id',
    path: '/third-party-cookie/seen.gif',
    httpOnly: true,
    secure: true,
    sameSite: 'None',
  });
  const minutesLeft = (cookies[0].expires - Date.now() / 1000) / 60;
  expect(minutesLeft).toBeGreaterThan(58);
  expect(minutesLeft).toBeLessThanOrEqual(60);
  expect(
    await context.cookies(`${HOSTS.tracker}/third-party-cookie.js`),
  ).toEqual([]);
});
