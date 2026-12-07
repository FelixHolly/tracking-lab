import { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

const BROWSER_NAMES: Record<string, string> = {
  chromium: 'Chrome',
  firefox: 'Firefox',
  webkit: 'Safari',
};

const ADDRESS = /^(\d{1,3}(\.\d{1,3}){3}|[0-9a-f:]+:[0-9a-f:]+)$/i;

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

const fact = (page: Page, label: string): Locator =>
  page.locator('.fact', { hasText: label }).locator('dd');

async function run(page: Page, label: string): Promise<void> {
  await page.getByRole('button', { name: label }).click();
  await expect(runner(page)).toHaveAttribute('data-outcome', 'exposed');
}

test('the first tap gives a personal result', async ({ page }, testInfo) => {
  await page.goto('/en/');
  await run(page, 'Show me what this site can see');
  await expect(fact(page, 'IP address')).toHaveText(ADDRESS);
  await expect(fact(page, 'Browser')).toHaveText(
    BROWSER_NAMES[testInfo.project.name],
  );
});

test.describe('with a forged forwarding header', () => {
  test.use({ extraHTTPHeaders: { 'X-Forwarded-For': '203.0.113.99' } });

  test('a client cannot choose its own address', async ({ page }) => {
    await page.goto('/en/');
    await run(page, 'Show me what this site can see');
    await expect(fact(page, 'IP address')).toHaveText(ADDRESS);
    await expect(runner(page)).not.toContainText('203.0.113.99');
  });
});

test("only the home experiment's endpoint is called", async ({ page }) => {
  const apiPaths: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith('/api/')) {
      apiPaths.push(pathname);
    }
  });
  await page.goto('/en/');
  await run(page, 'Show me what this site can see');
  expect(apiPaths).toEqual(['/api/experiments/request-data']);
});

test('the home experiment works in German', async ({ page }) => {
  await page.goto('/de/');
  await run(page, 'Zeig mir, was diese Seite sehen kann');
  await expect(fact(page, 'IP-Adresse')).toHaveText(ADDRESS);
  await expect(page.locator('.headline')).toHaveText(
    'Das hat uns eine einzige Anfrage verraten.',
  );
});
