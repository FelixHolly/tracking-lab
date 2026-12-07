import { Locator, Page } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { expect, test } from './fixtures';

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

async function run(page: Page, label: string): Promise<void> {
  await page.getByRole('button', { name: label }).click();
  await expect(runner(page)).toHaveAttribute('data-outcome', /.+/);
}

test.describe('the cache validator experiment', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/lab/etag');
  });

  test('a first run ends in the expected outcome', async ({
    page,
  }, testInfo) => {
    await run(page, 'Run this on my browser');
    await expect(runner(page)).toHaveAttribute(
      'data-outcome',
      expectedOutcome(testInfo.project.name, 'etag'),
    );
  });

  test('a recognised browser sees the header it sent', async ({
    page,
  }, testInfo) => {
    test.skip(
      expectedOutcome(testInfo.project.name, 'etag') !== 'exposed',
      'this engine does not reuse its copy',
    );
    await run(page, 'Run this on my browser');
    await expect(page.locator('.headline')).toContainText(
      'seen this number 2 times',
    );
    await expect(page.getByText('If-None-Match:')).toBeVisible();
  });

  test('check again counts one more visit', async ({ page }) => {
    await run(page, 'Run this on my browser');
    await page.getByRole('button', { name: 'Check again' }).click();
    await expect(page.locator('.headline')).toContainText('3 times');
  });

  test('the browser is recognised after a reload', async ({ page }) => {
    await run(page, 'Run this on my browser');
    await page.getByRole('button', { name: 'Check again' }).click();
    await expect(page.locator('.headline')).toContainText('3 times');
    await page.reload();
    await run(page, 'Run this on my browser');
    await expect(page.locator('.headline')).toContainText('4 times');
  });

  test('no cookie is involved', async ({ page, context }) => {
    await run(page, 'Run this on my browser');
    expect(await context.cookies()).toEqual([]);
  });

  test("only this experiment's endpoints are called", async ({ page }) => {
    const apiPaths: string[] = [];
    page.on('request', (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith('/api/')) {
        apiPaths.push(pathname);
      }
    });
    await run(page, 'Run this on my browser');
    expect(apiPaths.length).toBeGreaterThan(0);
    for (const path of apiPaths) {
      expect(path).toMatch(/^\/api\/experiments\/etag\//);
    }
  });

  test('the result survives a language switch', async ({ page }) => {
    await run(page, 'Run this on my browser');
    await page.getByRole('link', { name: 'Deutsch' }).click();
    await expect(page).toHaveURL(/\/de\/lab\/etag$/);
    await expect(page.locator('.earlier')).toContainText(
      /Hat in deinem Browser funktioniert|Von deinem Browser gestoppt/,
    );
  });
});

test('the cache validator experiment works in German', async ({
  page,
}, testInfo) => {
  await page.goto('/de/lab/etag');
  await run(page, 'In meinem Browser ausführen');
  await expect(runner(page)).toHaveAttribute(
    'data-outcome',
    expectedOutcome(testInfo.project.name, 'etag'),
  );
});
