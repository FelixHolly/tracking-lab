import { BrowserContext, Locator, Page } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { HOSTS, expect, test } from './fixtures';

const STORED = 'A number is now kept in 3 places in your browser.';
const DELETED = 'The cookie is gone. The copies are not.';
const BACK = 'The cookie is back, with the same number.';
const STILL_THERE = 'The cookie is still there, so nothing had to come back.';

const runner = (page: Page): Locator => page.locator('app-experiment-runner');
const headline = (page: Page): Locator => page.locator('.headline');

async function press(page: Page, label: string, expected: string) {
  await page.getByRole('button', { name: label }).click();
  await expect(headline(page)).toHaveText(expected);
}

async function storeDeleteVisit(page: Page): Promise<void> {
  await press(page, 'Run this on my browser', STORED);
  await press(page, 'Delete the cookie', DELETED);
  await press(page, 'Visit again', BACK);
}

async function jarCookie(context: BrowserContext) {
  const cookies = await context.cookies(HOSTS.lab);
  return cookies.find((cookie) => cookie.name === 'respawn_id');
}

const minutesLeft = (expires: number): number =>
  (expires - Date.now() / 1000) / 60;

const removeCopies = (page: Page): Promise<void> =>
  page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        localStorage.removeItem('cookie-respawning');
        const request = indexedDB.deleteDatabase('cookie-respawning');
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      }),
  );

test.describe('the cookie respawning experiment', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/lab/cookie-respawning');
  });

  test('the cookie comes back after it was deleted', async ({
    page,
    context,
  }, testInfo) => {
    await press(page, 'Run this on my browser', STORED);
    const number = (await jarCookie(context))?.value;
    expect(number).toMatch(/^[A-Za-z0-9_-]{22}$/);
    await expect(runner(page)).toHaveAttribute('data-outcome', 'inconclusive');

    await press(page, 'Delete the cookie', DELETED);
    expect(await jarCookie(context)).toBeUndefined();
    await expect(
      page.getByRole('button', { name: 'Visit again' }),
    ).toBeFocused();
    await expect(
      page.getByRole('button', { name: 'Delete the cookie' }),
    ).toHaveCount(0);

    await press(page, 'Visit again', BACK);
    await expect(runner(page)).toHaveAttribute(
      'data-outcome',
      expectedOutcome(testInfo.project.name, 'cookie-respawning'),
    );
    expect((await jarCookie(context))?.value).toBe(number);
    await expect(page.locator('.fact dd')).toHaveText([
      `respawn_id=${number}`,
      'empty',
      `respawn_id=${number}`,
      'storage, database',
    ]);
  });

  test('the cookie is scoped and limited', async ({ page, context }) => {
    await press(page, 'Run this on my browser', STORED);
    const cookie = await jarCookie(context);
    expect(cookie).toMatchObject({
      path: '/',
      secure: true,
      httpOnly: false,
      sameSite: 'Strict',
    });
    expect(minutesLeft(cookie?.expires ?? 0)).toBeGreaterThan(58);
    expect(minutesLeft(cookie?.expires ?? 0)).toBeLessThanOrEqual(60);
    expect(await context.cookies(Object.values(HOSTS))).toHaveLength(1);
  });

  test('a cookie brought back after half an hour ends with the first hour', async ({
    page,
    context,
  }) => {
    await page.clock.install();
    await press(page, 'Run this on my browser', STORED);
    await page.clock.fastForward('30:00');
    await press(page, 'Delete the cookie', DELETED);
    await press(page, 'Visit again', BACK);
    const cookie = await jarCookie(context);
    expect(minutesLeft(cookie?.expires ?? 0)).toBeGreaterThan(28);
    expect(minutesLeft(cookie?.expires ?? 0)).toBeLessThanOrEqual(30);
  });

  test('after the hour the visit is a first visit', async ({
    page,
    context,
  }) => {
    await page.clock.install();
    await press(page, 'Run this on my browser', STORED);
    const first = (await jarCookie(context))?.value;
    await page.clock.fastForward('01:01:00');
    // The browser's own clock did not move, so the test ends the cookie as the hour would.
    await context.clearCookies();
    await press(page, 'Visit again', STORED);
    // The headline is the same as before, so wait for the new number instead.
    await expect(page.locator('.fact dd code')).not.toHaveText(
      `respawn_id=${first}`,
    );
    const second = (await jarCookie(context))?.value;
    expect(second).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(second).not.toBe(first);
  });

  test('a visit without deleting brings nothing back', async ({ page }) => {
    await press(page, 'Run this on my browser', STORED);
    await press(page, 'Visit again', STILL_THERE);
    await expect(runner(page)).toHaveAttribute('data-outcome', 'inconclusive');
  });

  test('the cookie comes back in a new tab of the same browser', async ({
    page,
    context,
  }) => {
    await press(page, 'Run this on my browser', STORED);
    const number = (await jarCookie(context))?.value;
    await press(page, 'Delete the cookie', DELETED);
    const other = await context.newPage();
    await other.goto('/en/lab/cookie-respawning');
    await press(other, 'Run this on my browser', BACK);
    await expect(runner(other)).toHaveAttribute('data-outcome', 'exposed');
    expect((await jarCookie(context))?.value).toBe(number);
  });

  test('the German page sees the cookie the English page wrote', async ({
    page,
  }) => {
    await press(page, 'Run this on my browser', STORED);
    await page.goto('/de/lab/cookie-respawning');
    await press(
      page,
      'In meinem Browser ausführen',
      'Das Cookie ist noch da, es musste also nichts zurückkommen.',
    );
    await expect(runner(page)).toHaveAttribute('data-outcome', 'inconclusive');
  });

  test('with every copy removed the old number stays gone', async ({
    page,
    context,
  }) => {
    await storeDeleteVisit(page);
    const old = (await jarCookie(context))?.value;
    await context.clearCookies();
    await removeCopies(page);
    await press(
      page,
      'Visit again',
      'Every copy was gone. The old number did not come back.',
    );
    await expect(runner(page)).toHaveAttribute('data-outcome', 'protected');
    expect((await jarCookie(context))?.value).not.toBe(old);
  });

  test('none of the three presses calls the server', async ({ page }) => {
    const calls: string[] = [];
    page.on('request', (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith('/api/')) {
        calls.push(pathname);
      }
    });
    await storeDeleteVisit(page);
    expect(calls).toEqual([]);
  });

  test('forgetting removes the cookie and every copy', async ({
    page,
    context,
  }) => {
    await storeDeleteVisit(page);
    const old = (await jarCookie(context))?.value;
    await page.getByRole('button', { name: 'Forget everything now' }).click();
    await expect(page.getByText('Everything is forgotten.')).toBeVisible();
    expect(await context.cookies(Object.values(HOSTS))).toEqual([]);
    expect(
      await page.evaluate(async () => ({
        stored: localStorage.length + sessionStorage.length,
        databases: (await indexedDB.databases()).map(({ name }) => name),
      })),
    ).toEqual({ stored: 0, databases: [] });
    await page.reload();
    await press(page, 'Run this on my browser', STORED);
    expect((await jarCookie(context))?.value).not.toBe(old);
  });
});

test('a tab that never ran the experiment can forget what an earlier tab left', async ({
  page,
  context,
}) => {
  await page.goto('/en/lab/cookie-respawning');
  await press(page, 'Run this on my browser', STORED);
  const later = await context.newPage();
  await later.goto('/en/lab');
  await later.getByRole('button', { name: 'Forget everything now' }).click();
  await expect(later.getByText('Everything is forgotten.')).toBeVisible();
  expect(await context.cookies(Object.values(HOSTS))).toEqual([]);
  expect(
    await later.evaluate(async () => ({
      stored: localStorage.length,
      databases: (await indexedDB.databases()).map(({ name }) => name),
    })),
  ).toEqual({ stored: 0, databases: [] });
});

test('the cookie respawning experiment works in German', async ({ page }) => {
  await page.goto('/de/lab/cookie-respawning');
  await press(
    page,
    'In meinem Browser ausführen',
    'Eine Zahl liegt jetzt an 3 Stellen in deinem Browser.',
  );
  await press(page, 'Cookie löschen', 'Das Cookie ist weg. Die Kopien nicht.');
  await press(
    page,
    'Noch einmal vorbeikommen',
    'Das Cookie ist wieder da, mit derselben Zahl.',
  );
  await expect(runner(page)).toHaveAttribute('data-outcome', 'exposed');
});

test('a browser that refuses cookies and storage keeps nothing to bring back', async ({
  playwright,
  browserName,
  baseURL,
}) => {
  test.skip(browserName !== 'firefox', 'only Firefox takes this setting');
  const browser = await playwright.firefox.launch({
    firefoxUserPrefs: { 'network.cookie.cookieBehavior': 2 },
  });
  try {
    const page = await browser.newPage({ baseURL, ignoreHTTPSErrors: true });
    await page.goto('/en/lab/cookie-respawning');
    await press(
      page,
      'Run this on my browser',
      'Your browser kept neither the cookie nor the copies.',
    );
    await expect(runner(page)).toHaveAttribute('data-outcome', 'protected');
  } finally {
    await browser.close();
  }
});
