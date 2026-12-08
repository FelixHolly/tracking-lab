import { Locator, Page } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { HOSTS, expect, test } from './fixtures';

const TRACKER_HOSTNAME = new URL(HOSTS.tracker).hostname;
const RUNS = `${HOSTS.lab}/api/experiments/tracking-pixel/runs`;

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

async function run(
  page: Page,
  label = 'Run this on my browser',
): Promise<void> {
  await page.getByRole('button', { name: label }).click();
  await expect(runner(page)).toHaveAttribute('data-outcome', /.+/);
}

test.describe('the tracking pixel experiment', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/lab/tracking-pixel');
  });

  test('a run ends in the expected outcome', async ({ page }, testInfo) => {
    await run(page);
    await expect(runner(page)).toHaveAttribute(
      'data-outcome',
      expectedOutcome(testInfo.project.name, 'tracking-pixel'),
    );
    await expect(page.locator('.headline')).toContainText(
      'The tracker saw you here',
    );
    await expect(
      page.locator('.fact', { hasText: 'Site you were on' }).locator('dd'),
    ).toHaveText('this lab');
    await expect(
      page.locator('.fact', { hasText: 'Same IP address' }).locator('dd'),
    ).toHaveText('yes');
    await expect(
      page.locator('.fact', { hasText: 'Requests the tracker' }).locator('dd'),
    ).toHaveText('2');
  });

  test('the tracker is asked twice and nothing else leaves the lab', async ({
    page,
  }) => {
    const elsewhere: URL[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.hostname !== new URL(HOSTS.lab).hostname) {
        elsewhere.push(url);
      }
    });
    await run(page);
    expect(elsewhere.map((url) => url.hostname + url.pathname)).toEqual([
      `${TRACKER_HOSTNAME}/pixel.gif`,
      `${TRACKER_HOSTNAME}/pixel.gif`,
    ]);
  });

  test("the tracker's cookie is scoped and short-lived", async ({
    page,
    context,
  }) => {
    await run(page);
    const cookies = await context.cookies(`${HOSTS.tracker}/pixel.gif`);
    test.skip(cookies.length === 0, 'this engine did not keep the cookie');
    expect(cookies).toHaveLength(1);
    expect(cookies[0]).toMatchObject({
      name: 'pixel_id',
      path: '/pixel.gif',
      httpOnly: true,
      secure: true,
      sameSite: 'None',
    });
    const minutesLeft = (cookies[0].expires - Date.now() / 1000) / 60;
    expect(minutesLeft).toBeGreaterThan(58);
    expect(minutesLeft).toBeLessThanOrEqual(60);
    expect(await context.cookies(`${HOSTS.tracker}/`)).toEqual([]);
  });

  test("the server's copy is gone once the result shows", async ({
    page,
    request,
  }) => {
    const started = page.waitForResponse(
      (response) =>
        response.url() === RUNS && response.request().method() === 'POST',
    );
    await run(page);
    const { runId } = (await (await started).json()) as { runId: string };
    expect(runId).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect((await request.delete(`${RUNS}/${runId}`)).status()).toBe(404);
  });

  test('a blocked tracker reads as stopped', async ({ page, context }) => {
    await context.route(`${HOSTS.tracker}/**`, (route) => route.abort());
    await run(page);
    await expect(runner(page)).toHaveAttribute('data-outcome', 'protected');
    await expect(page.locator('.headline')).toHaveText(
      'The image never reached the tracker.',
    );
  });

  test('a hidden referrer reads as no clear result', async ({ page }) => {
    // What a browser or an extension does when it is set to send no referrer at all.
    await page.evaluate(() => {
      const policy = document.createElement('meta');
      policy.name = 'referrer';
      policy.content = 'no-referrer';
      document.head.append(policy);
    });
    await run(page);
    await expect(runner(page)).toHaveAttribute('data-outcome', 'inconclusive');
    await expect(page.locator('.headline')).toHaveText(
      'The image loaded, but the tracker could not tell where the request came from.',
    );
  });

  test('the dossier names the tracker', async ({ page }) => {
    await run(page);
    await page.goto('/en/dossier');
    await expect(page.locator('.folder')).toContainText(
      'Seen on this site by the demo tracker',
    );
  });
});

test('the tracking pixel experiment works in German', async ({ page }) => {
  await page.goto('/de/lab/tracking-pixel');
  await run(page, 'In meinem Browser ausführen');
  await expect(page.locator('.headline')).toContainText(
    'Der Tracker hat dich hier gesehen',
  );
});
