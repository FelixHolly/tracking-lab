import { HOSTS, expect, test } from './fixtures';

const ROLE_SENTENCES = {
  news: 'plays a news site',
  shop: 'plays a shop',
  tracker: 'plays the tracker',
} as const;

test('each hostname answers over HTTPS as its role', async ({ request }) => {
  for (const [role, sentence] of Object.entries(ROLE_SENTENCES)) {
    const response = await request.get(
      `${HOSTS[role as keyof typeof ROLE_SENTENCES]}/`,
    );
    expect(response.status(), role).toBe(200);
    expect(await response.text(), role).toContain(sentence);
  }
  const lab = await request.get(`${HOSTS.lab}/`, { maxRedirects: 0 });
  expect(lab.status()).toBe(302);
});

test('the lab api is not reachable on other hostnames', async ({ request }) => {
  const response = await request.get(
    `${HOSTS.tracker}/api/experiments/etag/resource`,
  );
  expect(response.status()).toBe(404);
});

test('root follows the language header', async ({ request }) => {
  const location = async (headers: Record<string, string>) => {
    const response = await request.get(`${HOSTS.lab}/`, {
      maxRedirects: 0,
      headers,
    });
    return response.headers()['location'];
  };
  expect(await location({ 'Accept-Language': 'de-DE,de;q=0.9' })).toBe('/de/');
  expect(await location({ 'Accept-Language': 'fr-FR' })).toBe('/en/');
  expect(await location({ 'Accept-Language': '' })).toBe('/en/');
});

test('unknown lab path is a real 404', async ({ request }) => {
  const response = await request.get(`${HOSTS.lab}/en/nope`);
  expect(response.status()).toBe(404);
});

test('the health endpoint is not public', async ({ request }) => {
  for (const origin of Object.values(HOSTS)) {
    const response = await request.get(`${origin}/actuator/health`);
    expect(response.status(), origin).toBe(404);
  }
});

test('security headers are present', async ({ request }) => {
  const response = await request.get(`${HOSTS.lab}/`, { maxRedirects: 0 });
  const headers = response.headers();
  expect(headers['content-security-policy']).toBe(
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://tracker.localhost; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  );
  expect(headers['strict-transport-security']).toBe('max-age=31536000');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['server']).toBeUndefined();
});

test('the proxy does not change validators', async ({ request }) => {
  const response = await request.get(
    `${HOSTS.lab}/api/experiments/etag/resource`,
  );
  expect(response.status()).toBe(200);
  expect(response.headers()['etag']).toMatch(/^"[A-Za-z0-9_-]{22}"$/);
});

test('a client cannot enlarge the request body past the limit', async ({
  request,
}) => {
  const response = await request.post(`${HOSTS.tracker}/`, {
    data: 'x'.repeat(64 * 1024),
  });
  expect(response.status()).toBe(413);
});

test('language pages are prerendered', async ({ request }) => {
  for (const lang of ['en', 'de']) {
    const response = await request.get(`${HOSTS.lab}/${lang}/`);
    expect(response.status(), lang).toBe(200);
    expect(await response.text(), lang).toContain(`lang="${lang}"`);
  }
});

test('unknown path shows the not-found page in its language', async ({
  request,
}) => {
  const german = await request.get(`${HOSTS.lab}/de/nope`);
  expect(german.status()).toBe(404);
  expect(await german.text()).toContain('Diese Seite gibt es nicht');
  const other = await request.get(`${HOSTS.lab}/zz/nope`);
  expect(other.status()).toBe(404);
  expect(await other.text()).toContain('This page does not exist');
});

test('the publisher sites allow the tracker and nothing else', async ({
  request,
}) => {
  for (const origin of [HOSTS.news, HOSTS.shop]) {
    const response = await request.get(`${origin}/`);
    expect(response.headers()['content-security-policy'], origin).toBe(
      "default-src 'none'; style-src 'unsafe-inline'; script-src https://tracker.localhost; img-src https://tracker.localhost; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    );
  }
});

test("the tracker's own pages may load nothing", async ({ request }) => {
  const response = await request.get(`${HOSTS.tracker}/`);
  expect(response.headers()['content-security-policy']).toBe(
    "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
  );
});

test('a page is asked for again, a file named after its content is kept', async ({
  request,
}) => {
  const page = await request.get(`${HOSTS.lab}/en/`);
  expect(page.headers()['cache-control']).toBe('no-cache');

  const html = await page.text();
  const files = [
    /src="(main-[\w-]{8}\.js)"/.exec(html)?.[1],
    /href="(styles-[\w-]{8}\.css)"/.exec(html)?.[1],
  ];
  for (const file of files) {
    expect(file).toBeDefined();
    const response = await request.get(`${HOSTS.lab}/${file}`);
    expect(response.status(), file).toBe(200);
    expect(response.headers()['cache-control'], file).toBe(
      'public, max-age=31536000, immutable',
    );
  }

  const font = /[\w-]+-[\w-]{8}\.woff2/.exec(
    await (await request.get(`${HOSTS.lab}/${files[1]}`)).text(),
  )?.[0];
  expect(font).toBeDefined();
  const fontResponse = await request.get(`${HOSTS.lab}/media/${font}`);
  expect(fontResponse.headers()['cache-control']).toContain('immutable');

  const icon = await request.get(`${HOSTS.lab}/favicon.ico`);
  expect(icon.headers()['cache-control']).toBe('no-cache');
});

test('a file that is not there is never kept, whatever its name', async ({
  request,
}) => {
  const response = await request.get(`${HOSTS.lab}/chunk-AAAAAAAA.js`);
  expect(response.status()).toBe(404);
  expect(response.headers()['cache-control']).toBe('no-cache');
});

test('the api answers are left as the experiments set them', async ({
  request,
}) => {
  const response = await request.get(
    `${HOSTS.lab}/api/experiments/request-data`,
  );
  expect(response.headers()['cache-control']).toBe('no-store');
});
