import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { ask, draw, ownPicture, withPicture } from '../canvas-picture';
import { HOSTS, expect, test } from '../fixtures';
import { follow, startTrip } from '../trip';

const WORKSPACE = join(__dirname, '../../../..');
const PROBE = `LogProbe/${randomBytes(9).toString('base64url')}`;

const compose = (...args: string[]): string =>
  execFileSync('docker', ['compose', ...args], {
    cwd: WORKSPACE,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

test.use({ userAgent: PROBE });

test('no log line holds request data', async ({ page, context, request }) => {
  test.setTimeout(180_000);
  await withPicture(context, ownPicture());

  await page.goto('/en/');
  await page
    .getByRole('button', { name: 'Show me what this site can see' })
    .click();
  await expect(page.locator('app-experiment-runner')).toHaveAttribute(
    'data-outcome',
    'exposed',
  );
  await expect(page.locator('app-experiment-runner pre')).toHaveText(PROBE);

  await page.goto('/en/lab/etag');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await expect(page.locator('app-experiment-runner')).toHaveAttribute(
    'data-outcome',
    /exposed|protected/,
  );
  const token = await page.evaluate(() => {
    const entries = JSON.parse(sessionStorage.getItem('dossier') ?? '[]') as {
      techniqueId: string;
      state: Record<string, string>;
    }[];
    return entries.find((entry) => entry.techniqueId === 'etag')?.state[
      'token'
    ];
  });
  expect(token).toMatch(/^[A-Za-z0-9_-]{22}$/);

  await page.goto('/en/lab/first-party-storage');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await expect(page.locator('app-experiment-runner')).toHaveAttribute(
    'data-outcome',
    /.+/,
  );
  await page.goto('/en/lab/tracking-pixel');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await expect(page.locator('app-experiment-runner')).toHaveAttribute(
    'data-outcome',
    /.+/,
  );
  const tripRuns: string[] = [];
  tripRuns.push(await startTrip(page, 'third-party-cookie'));
  await follow(page, '#to-shop', 'third-party-cookie');
  await follow(page, '#to-lab', 'third-party-cookie');
  tripRuns.push(await startTrip(page, 'link-decoration'));
  await expect(page.locator('#to-shop')).toHaveAttribute('href', /fbclid=/);
  const linkNumber = String(
    new URL(
      String(await page.locator('#to-shop').getAttribute('href')),
    ).searchParams.get('fbclid'),
  );
  expect(linkNumber).toMatch(/^[A-Za-z0-9_-]{22}$/);
  await follow(page, '#to-shop', 'link-decoration');
  await follow(page, '#to-lab', 'link-decoration');
  await expect(page.locator('app-experiment-runner')).toHaveAttribute(
    'data-outcome',
    /.+/,
  );

  await page.goto('/en/lab/cookie-respawning');
  for (const [label, headline] of [
    ['Run this on my browser', 'A number is now kept in 3 places'],
    ['Delete the cookie', 'The cookie is gone.'],
    ['Visit again', 'The cookie is back'],
  ]) {
    await page.getByRole('button', { name: label }).click();
    await expect(page.locator('.headline')).toContainText(headline);
  }
  const respawned = (await context.cookies(HOSTS.lab)).find(
    (cookie) => cookie.name === 'respawn_id',
  )?.value;
  expect(respawned).toMatch(/^[A-Za-z0-9_-]{22}$/);

  const asked = page.waitForRequest((sent) => sent.method() === 'POST');
  await draw(page);
  await ask(page, 1);
  const { fingerprint, tab } = (await asked).postDataJSON() as {
    fingerprint: string;
    tab: string;
  };
  expect(fingerprint).toMatch(/^[0-9a-f]{64}$/);
  expect(tab).toMatch(/^[A-Za-z0-9_-]{22}$/);

  // Requests that servers like to quote in their error logs.
  const marker = randomBytes(9).toString('hex');
  const api = `${HOSTS.lab}/api/experiments`;
  await request.get(`${api}/request-data?x=[${marker}]|{a}`);
  await request.get(`${api}/request-data`, {
    headers: { Accept: `${marker};;=/ not a media type` },
  });
  await request.get(`${api}/etag/sightings?token=${marker}%zz`);
  await request.post(`${api}/request-data`, { data: marker });
  await request.get(`${HOSTS.tracker}/?ref={${marker}}`);
  await request.post(`${api}/canvas-fingerprint/sightings`, { data: marker });
  await request.delete(
    `${api}/canvas-fingerprint/sightings?fingerprint=${fingerprint}&tab=${tab}`,
  );

  // Requests the visitor gives up on while the answer is still on its way.
  await page.evaluate(async (path) => {
    for (let round = 0; round < 150; round++) {
      const abort = new AbortController();
      const pending = fetch(path, { signal: abort.signal }).catch(() => null);
      await new Promise((done) => setTimeout(done, round % 6));
      abort.abort();
      await pending;
    }
  }, '/api/experiments/request-data');

  compose('stop', 'backend');
  try {
    const down = await request.get(`${HOSTS.lab}/api/experiments/request-data`);
    expect(down.status()).toBeGreaterThanOrEqual(500);
  } finally {
    // "start", not "up": the container must come back exactly as the stack was started.
    compose('start', 'backend');
  }
  await expect(async () => {
    const up = await request.get(`${HOSTS.lab}/api/experiments/request-data`);
    expect(up.status()).toBe(200);
  }).toPass({ timeout: 60_000 });

  const logs = compose('logs', '--no-color');
  expect(logs).not.toContain(PROBE);
  expect(logs).not.toContain(token);
  expect(logs).not.toContain(marker);
  expect(logs).not.toContain('/api/experiments/');
  for (const secret of [...tripRuns, linkNumber, respawned, fingerprint, tab]) {
    expect(logs).not.toContain(secret);
  }
  for (const trace of [
    'run=',
    '/article',
    '/product',
    'seen.gif',
    'pixel.gif',
    'visitor=',
    'fbclid',
    'respawn_id',
    'fingerprint=',
    'tab=',
  ]) {
    expect(logs, trace).not.toContain(trace);
  }
});
