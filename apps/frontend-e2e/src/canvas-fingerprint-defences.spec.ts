import {
  NOT_RECOGNISED,
  ask,
  draw,
  ownPicture,
  withPicture,
} from './canvas-picture';
import { expect, test } from './fixtures';

test('a browser that changes the picture on every read is protected', async ({
  playwright,
  browserName,
  baseURL,
}) => {
  test.skip(browserName !== 'firefox', 'only Firefox takes this setting');
  const browser = await playwright.firefox.launch({
    firefoxUserPrefs: { 'privacy.resistFingerprinting': true },
  });
  try {
    const page = await browser.newPage({ baseURL, ignoreHTTPSErrors: true });
    const calls: string[] = [];
    page.on('request', (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith('/api/')) {
        calls.push(pathname);
      }
    });
    await page.goto('/en/lab/canvas-fingerprint');
    await page.getByRole('button', { name: 'Run this on my browser' }).click();
    await expect(page.locator('.headline')).toHaveText(
      'Your browser gave a different picture each time this page read it.',
    );
    await expect(page.locator('app-experiment-runner')).toHaveAttribute(
      'data-outcome',
      'protected',
    );
    await expect(
      page.getByRole('button', { name: 'Can I be recognised?' }),
    ).toHaveCount(0);
    expect(calls).toEqual([]);
  } finally {
    await browser.close();
  }
});

// Playwright's engines cannot switch this defence on, so two windows are given two pictures.
test('with simulated noise per session, the next session is not recognised', async ({
  page,
  context,
  browser,
  baseURL,
}) => {
  await withPicture(context, ownPicture());
  await draw(page);
  await ask(page, 1);
  await expect(page.locator('.headline')).toHaveText(NOT_RECOGNISED);

  const nextSession = await browser.newContext({
    baseURL,
    ignoreHTTPSErrors: true,
  });
  await withPicture(nextSession, ownPicture());
  const next = await nextSession.newPage();
  await draw(next);
  await ask(next, 1);
  await expect(next.locator('.headline')).toHaveText(NOT_RECOGNISED);
  await nextSession.close();
});
