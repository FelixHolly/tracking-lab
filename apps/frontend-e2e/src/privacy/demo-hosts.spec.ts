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

  test(`the lab's API is not reachable on ${host}`, async ({ request }) => {
    for (const path of [
      '/api/experiments/request-data',
      '/api/experiments/tracking-pixel/runs',
    ]) {
      const response = await request.fetch(`${host}${path}`, {
        method: path.endsWith('/runs') ? 'POST' : 'GET',
      });
      expect(response.status(), path).toBe(404);
      expect(response.headers()['set-cookie'], path).toBeUndefined();
    }
  });
}

test('the tracker answers /pixel.gif with a plain image when no run is live', async ({
  request,
}) => {
  for (const query of [
    '',
    '?run=k3f9Qw2LxT0aBc8dEfGhIj',
    '?run=%3Cscript%3E',
  ]) {
    const response = await request.get(`${HOSTS.tracker}/pixel.gif${query}`, {
      headers: { Referer: `${HOSTS.lab}/` },
    });
    expect(response.status(), query).toBe(200);
    expect(response.headers()['content-type'], query).toBe('image/gif');
    expect(response.headers()['set-cookie'], query).toBeUndefined();
  }
});

test('the publisher sites have no pixel', async ({ request }) => {
  for (const host of [HOSTS.news, HOSTS.shop]) {
    expect((await request.get(`${host}/pixel.gif`)).status(), host).toBe(404);
  }
});
