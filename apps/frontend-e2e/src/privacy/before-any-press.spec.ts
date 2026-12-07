import { HOSTS, expect, test } from '../fixtures';
import { PAGES } from '../pages';

const LAB_HOSTNAME = new URL(HOSTS.lab).hostname;

for (const path of PAGES) {
  test(`${path} does nothing before a button is pressed`, async ({
    page,
    context,
  }) => {
    const requests: URL[] = [];
    const violations: string[] = [];
    page.on('request', (request) => requests.push(new URL(request.url())));
    page.on('console', (message) => {
      if (/content.security.policy/i.test(message.text())) {
        violations.push(message.text());
      }
    });

    await page.goto(path);
    await expect(page.locator('app-site-footer')).toBeVisible();
    await page.waitForFunction(() =>
      document.querySelector('app-root')?.hasAttribute('ng-version'),
    );

    expect(await context.cookies(Object.values(HOSTS))).toEqual([]);
    expect(
      await page.evaluate(() => localStorage.length + sessionStorage.length),
    ).toBe(0);
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.filter((url) => url.pathname.startsWith('/api/'))).toEqual(
      [],
    );
    expect(requests.filter((url) => url.hostname !== LAB_HOSTNAME)).toEqual([]);
    expect(violations).toEqual([]);
  });
}
