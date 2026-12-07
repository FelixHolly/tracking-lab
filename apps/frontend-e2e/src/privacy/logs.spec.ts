import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { HOSTS, expect, test } from '../fixtures';

const WORKSPACE = join(__dirname, '../../../..');
const PROBE = `LogProbe/${randomBytes(9).toString('base64url')}`;

const compose = (...args: string[]): string =>
  execFileSync('docker', ['compose', ...args], {
    cwd: WORKSPACE,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

test.use({ userAgent: PROBE });

test('no log line holds request data', async ({ page, request }) => {
  test.setTimeout(120_000);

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
  expect(logs).not.toContain('/api/experiments/');
});
