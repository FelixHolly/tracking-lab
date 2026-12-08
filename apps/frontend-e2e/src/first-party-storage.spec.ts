import { Locator, Page } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { HOSTS, expect, test } from './fixtures';

const VISITS = `${HOSTS.lab}/api/experiments/first-party-storage/visits`;

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

async function run(page: Page, label: string): Promise<void> {
  await page.getByRole('button', { name: label }).click();
  await expect(runner(page)).toHaveAttribute('data-outcome', /.+/);
}

test.describe('the first-party storage experiment', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/lab/first-party-storage');
  });

  test('a first run is recognised on visit 2', async ({ page }, testInfo) => {
    await run(page, 'Run this on my browser');
    await expect(runner(page)).toHaveAttribute(
      'data-outcome',
      expectedOutcome(testInfo.project.name, 'first-party-storage'),
    );
    await expect(page.locator('.headline')).toHaveText(
      'Recognised. This is visit 2.',
    );
  });

  test('check again counts one more', async ({ page }) => {
    await run(page, 'Run this on my browser');
    await page.getByRole('button', { name: 'Check again' }).click();
    await expect(page.locator('.headline')).toHaveText(
      'Recognised. This is visit 3.',
    );
  });

  test('the count goes on after a reload', async ({ page }) => {
    await run(page, 'Run this on my browser');
    await page.reload();
    await run(page, 'Run this on my browser');
    await expect(page.locator('.headline')).toHaveText(
      'Recognised. This is visit 3.',
    );
  });

  test('the cookie reaches only this experiment', async ({ page, context }) => {
    await run(page, 'Run this on my browser');
    expect(await context.cookies(`${HOSTS.lab}/en/`)).toEqual([]);
    expect(await context.cookies(`${HOSTS.lab}/api/experiments/etag`)).toEqual(
      [],
    );
    const [cookie, ...others] = await context.cookies(VISITS);
    expect(others).toEqual([]);
    expect(cookie).toMatchObject({
      name: 'visitor',
      path: '/api/experiments/first-party-storage',
      httpOnly: true,
      secure: true,
      sameSite: 'Strict',
    });
    const minutesLeft = (cookie.expires - Date.now() / 1000) / 60;
    expect(minutesLeft).toBeGreaterThan(58);
    expect(minutesLeft).toBeLessThanOrEqual(60);
  });

  test("only this experiment's endpoint is called", async ({ page }) => {
    const apiPaths: string[] = [];
    page.on('request', (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith('/api/')) {
        apiPaths.push(pathname);
      }
    });
    await run(page, 'Run this on my browser');
    expect(apiPaths).toEqual([
      '/api/experiments/first-party-storage/visits',
      '/api/experiments/first-party-storage/visits',
    ]);
  });

  test('forgetting removes the cookie, the storage entry and the count', async ({
    page,
    context,
  }) => {
    await run(page, 'Run this on my browser');
    await page.getByRole('button', { name: 'Forget everything now' }).click();
    await expect(page.getByText('Everything is forgotten.')).toBeVisible();
    expect(await context.cookies(Object.values(HOSTS))).toEqual([]);
    expect(await context.cookies(VISITS)).toEqual([]);
    expect(
      await page.evaluate(() => localStorage.length + sessionStorage.length),
    ).toBe(0);
    await page.reload();
    await run(page, 'Run this on my browser');
    await expect(page.locator('.headline')).toHaveText(
      'Recognised. This is visit 2.',
    );
  });
});

test('the first-party storage experiment works in German', async ({ page }) => {
  await page.goto('/de/lab/first-party-storage');
  await run(page, 'In meinem Browser ausführen');
  await expect(page.locator('.headline')).toHaveText(
    'Wiedererkannt. Das ist Besuch 2.',
  );
});
