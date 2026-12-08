import { Locator, Page, TestInfo } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { expect, test } from './fixtures';

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

const skipUnlessRecognised = (testInfo: TestInfo): void =>
  test.skip(
    expectedOutcome(testInfo.project.name, 'etag') !== 'exposed',
    'this engine does not reuse its copy',
  );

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
    skipUnlessRecognised(testInfo);
    await run(page, 'Run this on my browser');
    await expect(page.locator('.headline')).toContainText(
      'seen this number 2 times',
    );
    await expect(page.getByText('If-None-Match:')).toBeVisible();
  });

  test('check again counts one more visit', async ({ page }, testInfo) => {
    skipUnlessRecognised(testInfo);
    await run(page, 'Run this on my browser');
    await page.getByRole('button', { name: 'Check again' }).click();
    await expect(page.locator('.headline')).toContainText('3 times');
  });

  test('the browser is recognised after a reload', async ({
    page,
  }, testInfo) => {
    skipUnlessRecognised(testInfo);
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
    const outcome = await runner(page).getAttribute('data-outcome');
    await page.getByRole('link', { name: 'Deutsch' }).click();
    await expect(page).toHaveURL(/\/de\/lab\/etag$/);
    await expect(runner(page)).toHaveAttribute('data-outcome', outcome ?? '');
    await expect(
      page.getByRole('button', { name: 'Noch einmal prüfen' }),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  });

  test('an earlier result is still named after a reload in German', async ({
    page,
  }) => {
    await run(page, 'Run this on my browser');
    await page.goto('/de/lab/etag');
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

test('the next experiment starts without the result of the previous one', async ({
  page,
}) => {
  await page.goto('/en/lab/request-data');
  await run(page, 'Run this on my browser');
  await page.getByRole('link', { name: /^Next:/ }).click();
  await expect(page).toHaveURL(/\/en\/lab\/first-party-storage$/);
  await expect(
    page.getByRole('button', { name: 'Run this on my browser' }),
  ).toBeVisible();
  await expect(runner(page)).not.toHaveAttribute('data-outcome', /.*/);
  await expect(page.locator('.folder')).toHaveCount(0);
});

test('WebKit is recognised outside a private window', async ({
  playwright,
  browserName,
  baseURL,
}, testInfo) => {
  test.skip(browserName !== 'webkit', 'the other engines cache by default');
  const context = await playwright.webkit.launchPersistentContext(
    testInfo.outputPath('profile'),
    { baseURL },
  );
  try {
    const page = await context.newPage();
    await page.goto('/en/lab/etag');
    await run(page, 'Run this on my browser');
    await expect(runner(page)).toHaveAttribute('data-outcome', 'exposed');
    await expect(page.locator('.headline')).toContainText(
      'seen this number 2 times',
    );
  } finally {
    await context.close();
  }
});
