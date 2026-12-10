import { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const STEPS = [
  'request-data',
  'first-party-storage',
  'tracking-pixel',
  'third-party-cookie',
  'link-decoration',
  'etag',
  'cookie-respawning',
  'canvas-fingerprint',
] as const;

async function runBox(page: Page): Promise<string[]> {
  return page.locator('app-experiment-runner .disclosure li').allInnerTexts();
}

test('the footer leads to the pages about the site', async ({ page }) => {
  await page.goto('/en/lab');
  const footer = page.getByRole('navigation', { name: 'About this site' });
  await footer.getByRole('link', { name: 'About' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'About this site' }),
  ).toBeVisible();
  await expect(page.locator('main ol > li')).toHaveCount(9);

  await footer.getByRole('link', { name: 'Privacy' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Privacy' }),
  ).toBeVisible();
  await expect(
    footer.getByRole('link', { name: 'Source code' }),
  ).toHaveAttribute('href', /^https:\/\/github\.com\//);
});

for (const locale of ['en', 'de'] as const) {
  test(`the privacy page repeats every run box word for word (${locale})`, async ({
    page,
  }) => {
    test.skip(
      test.info().project.name !== 'chromium',
      'the text does not depend on the engine',
    );
    const boxes: string[][] = [];
    for (const step of STEPS) {
      await page.goto(`/${locale}/lab/${step}`);
      boxes.push(await runBox(page));
    }
    await page.goto(`/${locale}/privacy`);
    const sections = page.locator('.experiment');
    await expect(sections).toHaveCount(STEPS.length);
    for (const [index, box] of boxes.entries()) {
      expect(box.length).toBeGreaterThan(0);
      expect(await sections.nth(index).locator('li').allInnerTexts()).toEqual(
        box,
      );
    }
  });
}

test('the language switch keeps the visitor on the page', async ({ page }) => {
  await page.goto('/en/privacy');
  await page.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de\/privacy$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Datenschutz' }),
  ).toBeVisible();
  await expect(page.locator('.experiment').first()).toContainText(
    'Nichts verlässt diese Website.',
  );
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of ['/en/about', '/de/privacy']) {
    test(`${path} is readable`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(
        page.getByRole('heading', { level: 2 }).first(),
      ).toBeVisible();
    });
  }
});
