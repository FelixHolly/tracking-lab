import { Locator, Page } from '@playwright/test';
import { expectedOutcome } from './expected-outcomes';
import { HOSTS, expect, test } from './fixtures';
import { follow, startTrip } from './trip';

const TECHNIQUE = 'link-decoration';
const NUMBER = /^[A-Za-z0-9_-]{22}$/;

const runner = (page: Page): Locator => page.locator('app-experiment-runner');

async function decoratedLink(page: Page): Promise<URL> {
  await expect(page.locator('#to-shop')).toHaveAttribute('href', /fbclid=/);
  return new URL((await page.locator('#to-shop').getAttribute('href')) ?? '');
}

async function openShopWithout(
  page: Page,
  removed: readonly string[],
): Promise<void> {
  const link = await decoratedLink(page);
  for (const name of removed) {
    link.searchParams.delete(name);
  }
  const reported = page.waitForResponse((response) =>
    response.url().includes('/link-decoration/seen.gif'),
  );
  await page.goto(link.href);
  await reported;
}

test('the trip ends in the expected outcome', async ({ page }, testInfo) => {
  await startTrip(page, TECHNIQUE);
  const link = await decoratedLink(page);
  const number = link.searchParams.get('fbclid') ?? '';
  expect(number).toMatch(NUMBER);
  expect(link.searchParams.get('visit_ref')).toBe(number);

  await follow(page, '#to-shop', TECHNIQUE);
  const shop = new URL(page.url());
  expect(shop.searchParams.get('fbclid')).toBe(number);
  expect(shop.searchParams.get('visit_ref')).toBe(number);

  await follow(page, '#to-lab', TECHNIQUE);
  await expect(runner(page)).toHaveAttribute(
    'data-outcome',
    expectedOutcome(testInfo.project.name, TECHNIQUE),
  );
  await expect(page).toHaveURL(/\/en\/lab\/link-decoration$/);
  await expect(page.locator('.headline')).toHaveText(
    'Followed. Both numbers in the link reached the shop.',
  );
  await expect(
    page.locator('.fact', { hasText: 'visit_ref' }).locator('dd'),
  ).toHaveText('arrived');
});

test('the news site holds the number in its own cookie and the tracker has none', async ({
  page,
  context,
}) => {
  await startTrip(page, TECHNIQUE);
  const number = (await decoratedLink(page)).searchParams.get('fbclid');
  const [cookie, ...others] = await context.cookies(`${HOSTS.news}/article`);
  expect(others).toEqual([]);
  expect(cookie).toMatchObject({
    name: 'visit_id',
    value: number,
    path: '/article',
    httpOnly: false,
    secure: true,
    sameSite: 'Lax',
  });
  const minutesLeft = (cookie.expires - Date.now() / 1000) / 60;
  expect(minutesLeft).toBeGreaterThan(58);
  expect(minutesLeft).toBeLessThanOrEqual(60);
  await follow(page, '#to-shop', TECHNIQUE);
  expect(
    await context.cookies([
      `${HOSTS.tracker}/`,
      `${HOSTS.tracker}/link-decoration/seen.gif`,
    ]),
  ).toEqual([]);
});

test('a browser that removes the well-known name is still followed', async ({
  page,
}) => {
  await startTrip(page, TECHNIQUE);
  await openShopWithout(page, ['fbclid']);
  await follow(page, '#to-lab', TECHNIQUE);
  await expect(runner(page)).toHaveAttribute('data-outcome', 'exposed');
  await expect(page.locator('.headline')).toHaveText(
    'Followed. Your browser removed the well-known number, but the unknown one got through.',
  );
  await expect(
    page.locator('.fact', { hasText: 'fbclid' }).locator('dd'),
  ).toHaveText('did not arrive');
});

test('a browser that removes both is not followed', async ({ page }) => {
  await startTrip(page, TECHNIQUE);
  await openShopWithout(page, ['fbclid', 'visit_ref']);
  await expect(page.locator('#to-lab')).toHaveAttribute('href', /fbclid=/);
  await follow(page, '#to-lab', TECHNIQUE);
  await expect(page).toHaveURL(/\/en\/lab\/link-decoration$/);
  await expect(runner(page)).toHaveAttribute('data-outcome', 'protected');
  await expect(page.locator('.headline')).toHaveText(
    'Neither number in the link reached the shop.',
  );
});

test('a blocked tracker reads as stopped', async ({ page, context }) => {
  await context.route(`${HOSTS.tracker}/**`, (route) => route.abort());
  await startTrip(page, TECHNIQUE, 'en', false);
  await follow(page, '#to-shop', TECHNIQUE, false);
  await follow(page, '#to-lab', TECHNIQUE);
  await expect(runner(page)).toHaveAttribute('data-outcome', 'protected');
  await expect(page.locator('.headline')).toHaveText(
    'The tracker never loaded on either site.',
  );
});

test('the trip works in German', async ({ page }) => {
  await startTrip(page, TECHNIQUE, 'de');
  await follow(page, '#to-shop', TECHNIQUE);
  await follow(page, '#to-lab', TECHNIQUE);
  await expect(page).toHaveURL(/\/de\/lab\/link-decoration$/);
  await expect(page.locator('.headline')).toHaveText(
    'Verfolgt. Beide Nummern im Link sind im Shop angekommen.',
  );
});
