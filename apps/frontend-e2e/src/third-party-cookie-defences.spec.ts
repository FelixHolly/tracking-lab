import { expect, test } from './fixtures';
import { follow, startTrip } from './trip';

const TECHNIQUE = 'third-party-cookie';

// Playwright's Firefox accepts every cookie. These are the two settings shipped browsers use instead.
const DEFENCES = [
  {
    name: 'a cookie jar per site keeps the visits apart',
    cookieBehavior: 5,
    headline: 'Your browser gave the tracker a different cookie on each site.',
  },
  {
    name: 'refusing third-party cookies leaves the tracker without one',
    cookieBehavior: 1,
    headline:
      "Your browser did not return the tracker's cookie on either site.",
  },
] as const;

for (const defence of DEFENCES) {
  test(`${defence.name}`, async ({ playwright, browserName, baseURL }) => {
    test.skip(browserName !== 'firefox', 'only Firefox takes this setting');
    const browser = await playwright.firefox.launch({
      firefoxUserPrefs: {
        'network.cookie.cookieBehavior': defence.cookieBehavior,
      },
    });
    try {
      const page = await browser.newPage({ baseURL, ignoreHTTPSErrors: true });
      await startTrip(page, TECHNIQUE);
      await follow(page, '#to-shop', TECHNIQUE);
      await follow(page, '#to-lab', TECHNIQUE);
      await expect(page.locator('app-experiment-runner')).toHaveAttribute(
        'data-outcome',
        'protected',
      );
      await expect(page.locator('.headline')).toHaveText(defence.headline);
    } finally {
      await browser.close();
    }
  });
}
