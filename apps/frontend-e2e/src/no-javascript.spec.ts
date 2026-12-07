import { expect, test } from './fixtures';

test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'one engine is enough for static HTML',
  );

  test('the explanation is readable and the button is off', async ({
    page,
  }) => {
    await page.goto('/en/lab/etag');
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'An identifier without a cookie',
      }),
    ).toBeVisible();
    await expect(
      page.getByText('Your browser keeps copies of files'),
    ).toBeVisible();
    await expect(page.getByText('If you press the button')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Run this on my browser' }),
    ).toBeDisabled();
    await expect(
      page.getByText('The experiments need JavaScript.'),
    ).toBeVisible();
  });

  test('each section opens on click', async ({ page }) => {
    await page.goto('/en/lab/etag');
    const sections = [
      ['How it works, with the code', 'called an ETag'],
      ['Who uses this', 'In 2011, researchers'],
      ['How to protect yourself', 'Clear cached files'],
    ] as const;
    for (const [summary, text] of sections) {
      await expect(page.getByText(text)).toBeHidden();
      await page.getByText(summary, { exact: true }).click();
      await expect(page.getByText(text)).toBeVisible();
    }
  });
});
