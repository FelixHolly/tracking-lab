import { HOSTS, expect, test } from '../fixtures';

const DEMO_HOSTS = [HOSTS.news, HOSTS.shop, HOSTS.tracker];

for (const host of DEMO_HOSTS) {
  test(`${host} sets no cookie and runs no script`, async ({
    page,
    context,
  }) => {
    const scripts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'script') {
        scripts.push(request.url());
      }
    });
    const response = await page.goto(`${host}/`);
    expect(response?.status()).toBe(200);
    expect(await response?.headerValue('set-cookie')).toBeNull();
    expect(await page.locator('script').count()).toBe(0);
    expect(scripts).toEqual([]);
    expect(await context.cookies(Object.values(HOSTS))).toEqual([]);
  });

  test(`${host} offers no tracking endpoint yet`, async ({ request }) => {
    for (const path of ['/pixel.gif', '/api/experiments/request-data']) {
      const response = await request.get(`${host}${path}`);
      expect(response.status(), path).toBe(404);
      expect(response.headers()['set-cookie'], path).toBeUndefined();
    }
  });
}
