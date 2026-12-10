import { Browser, Page } from '@playwright/test';
import {
  DRAWN,
  NOT_RECOGNISED,
  RECOGNISED,
  ask,
  draw,
  ownPicture,
  row,
  withPicture,
} from './canvas-picture';
import { expectedOutcome } from './expected-outcomes';
import { expect, test } from './fixtures';

const SIGHTINGS = '/api/experiments/canvas-fingerprint/sightings';
const ELSEWHERE = 'Seen from elsewhere in the last hour';

const runner = (page: Page) => page.locator('app-experiment-runner');
const headline = (page: Page) => page.locator('.headline');

async function otherWindow(
  browser: Browser,
  baseURL: string | undefined,
  picture?: number,
): Promise<Page> {
  const context = await browser.newContext({
    baseURL,
    ignoreHTTPSErrors: true,
  });
  if (picture !== undefined) {
    await withPicture(context, picture);
  }
  return context.newPage();
}

function apiCalls(page: Page): { path: string; body: string | null }[] {
  const calls: { path: string; body: string | null }[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith('/api/')) {
      calls.push({ path: pathname, body: request.postData() });
    }
  });
  return calls;
}

async function elsewhereAskedOf(page: Page): Promise<number> {
  const answered = page.waitForResponse(
    (response) =>
      response.url().endsWith(SIGHTINGS) &&
      response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Can I be recognised?' }).click();
  const { seenElsewhere } = (await (await answered).json()) as {
    seenElsewhere: number;
  };
  return seenElsewhere;
}

/**
 * Every test of an engine shares the count of its picture, and that count can run out between
 * the two questions. The first window then asks again: it must now see the second one.
 */
async function witnessOf(
  first: Page,
  second: Page,
  secondSawFirst: boolean,
): Promise<Page> {
  if (secondSawFirst) {
    return second;
  }
  await elsewhereAskedOf(first);
  return first;
}

test.describe('the canvas fingerprint experiment', () => {
  test('drawing shows the picture and sends nothing', async ({ page }) => {
    const calls = apiCalls(page);
    await draw(page);
    await expect(runner(page)).toHaveAttribute('data-outcome', 'inconclusive');
    const picture = page.getByRole('img', {
      name: /^The test picture as your browser drew it/,
    });
    await expect(picture).toBeVisible();
    await expect(picture).toHaveAttribute('src', /^data:image\/png;base64,/);
    await expect(row(page, 'Short form of the code')).toHaveText(
      /^[0-9a-f]{8}\.\.\.$/,
    );
    await expect(
      page.getByText(
        'Sends the code of your picture and a random number for this tab to our server.',
      ),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Draw again' }),
    ).toBeVisible();
    expect(calls).toEqual([]);
  });

  test('the question sends one request with the fingerprint and the number of the tab', async ({
    page,
    context,
  }) => {
    await withPicture(context, ownPicture());
    const calls = apiCalls(page);
    await draw(page);
    await ask(page, 1);
    expect(calls).toHaveLength(1);
    expect(calls[0].path).toBe(SIGHTINGS);
    expect(calls[0].body).toMatch(
      /^\{"fingerprint":"[0-9a-f]{64}","tab":"[A-Za-z0-9_-]{22}"\}$/,
    );
    await page.getByRole('button', { name: 'Forget everything now' }).click();
    await expect(page.getByText('Everything is forgotten.')).toBeVisible();
  });

  test('a picture nobody else draws is not recognised, however often this tab asks', async ({
    page,
    context,
  }) => {
    await withPicture(context, ownPicture());
    await draw(page);
    for (const sent of [1, 2, 3]) {
      await ask(page, sent);
      await expect(headline(page)).toHaveText(NOT_RECOGNISED);
      await expect(row(page, ELSEWHERE)).toHaveText('0');
    }
    await expect(runner(page)).toHaveAttribute('data-outcome', 'inconclusive');
  });

  test('a question the server counted but whose answer was lost is not taken for someone else', async ({
    page,
    context,
  }) => {
    await withPicture(context, ownPicture());
    await draw(page);
    await page.route(`**${SIGHTINGS}`, async (route) => {
      await route.fetch();
      await route.abort();
    });
    await page.getByRole('button', { name: 'Can I be recognised?' }).click();
    await expect(runner(page)).toHaveAttribute('data-outcome', 'failed');
    await page.unroute(`**${SIGHTINGS}`);

    await page.getByRole('button', { name: 'Run this on my browser' }).click();
    await expect(headline(page)).toHaveText(DRAWN);
    await ask(page, 2);
    await expect(headline(page)).toHaveText(NOT_RECOGNISED);
    await expect(row(page, ELSEWHERE)).toHaveText('0');
  });

  test('forgetting takes off a question whose answer was lost', async ({
    page,
    context,
    browser,
    baseURL,
  }) => {
    const picture = ownPicture();
    await withPicture(context, picture);
    await draw(page);
    await page.route(`**${SIGHTINGS}`, async (route) => {
      await route.fetch();
      await route.abort();
    });
    await page.getByRole('button', { name: 'Can I be recognised?' }).click();
    await expect(runner(page)).toHaveAttribute('data-outcome', 'failed');
    await page.unroute(`**${SIGHTINGS}`);
    await page.getByRole('button', { name: 'Forget everything now' }).click();
    await expect(page.getByText('Everything is forgotten.')).toBeVisible();

    const other = await otherWindow(browser, baseURL, picture);
    await draw(other);
    await ask(other, 1);
    await expect(headline(other)).toHaveText(NOT_RECOGNISED);
    await other.context().close();
  });

  test('the same picture from another window is recognised', async ({
    page,
    context,
    browser,
    baseURL,
  }) => {
    const picture = ownPicture();
    await withPicture(context, picture);
    await draw(page);
    await ask(page, 1);
    await expect(headline(page)).toHaveText(NOT_RECOGNISED);

    const other = await otherWindow(browser, baseURL, picture);
    await draw(other);
    await ask(other, 1);
    await expect(headline(other)).toHaveText(RECOGNISED);
    await expect(row(other, ELSEWHERE)).toHaveText('1');
    await expect(runner(other)).toHaveAttribute('data-outcome', 'exposed');

    await other.getByRole('button', { name: 'Draw again' }).click();
    await expect(headline(other)).toHaveText(DRAWN);
    await expect(runner(other)).toHaveAttribute('data-outcome', 'exposed');
    await other.context().close();
  });

  test("this engine's own picture is recognised across windows", async ({
    page,
    browser,
    baseURL,
  }, testInfo) => {
    await draw(page);
    await ask(page, 1);
    const other = await otherWindow(browser, baseURL);
    await draw(other);
    const seen = await elsewhereAskedOf(other);
    const witness = await witnessOf(page, other, seen > 0);
    await expect(runner(witness)).toHaveAttribute(
      'data-outcome',
      expectedOutcome(testInfo.project.name, 'canvas-fingerprint'),
    );
    await expect(headline(witness)).toHaveText(RECOGNISED);
    await other.context().close();
  });

  test('the last step leads on to the dossier', async ({ page }) => {
    await page.goto('/en/lab/canvas-fingerprint');
    await page.getByRole('link', { name: 'See your dossier' }).click();
    await expect(page).toHaveURL(/\/en\/dossier$/);
  });

  test("forgetting takes this tab's sightings off the server", async ({
    page,
    context,
    browser,
    baseURL,
  }) => {
    const picture = ownPicture();
    await withPicture(context, picture);
    await draw(page);
    await ask(page, 1);
    await ask(page, 2);
    await page.getByRole('button', { name: 'Forget everything now' }).click();
    await expect(page.getByText('Everything is forgotten.')).toBeVisible();

    const other = await otherWindow(browser, baseURL, picture);
    await draw(other);
    await ask(other, 1);
    await expect(headline(other)).toHaveText(NOT_RECOGNISED);
    await expect(row(other, ELSEWHERE)).toHaveText('0');
    await other.context().close();
  });

  test("forgetting leaves other windows' sightings", async ({
    page,
    context,
    browser,
    baseURL,
  }) => {
    const picture = ownPicture();
    await withPicture(context, picture);
    await draw(page);
    await ask(page, 1);
    const second = await otherWindow(browser, baseURL, picture);
    await draw(second);
    await ask(second, 1);
    await page.getByRole('button', { name: 'Forget everything now' }).click();
    await expect(page.getByText('Everything is forgotten.')).toBeVisible();

    const third = await otherWindow(browser, baseURL, picture);
    await draw(third);
    await ask(third, 1);
    await expect(headline(third)).toHaveText(RECOGNISED);
    await expect(row(third, ELSEWHERE)).toHaveText('1');
    await second.context().close();
    await third.context().close();
  });
});

test('the canvas fingerprint experiment works in German', async ({
  page,
  context,
}) => {
  await withPicture(context, ownPicture());
  await page.goto('/de/lab/canvas-fingerprint');
  await page
    .getByRole('button', { name: 'In meinem Browser ausführen' })
    .click();
  await expect(headline(page)).toHaveText(
    'Dein Browser hat dieses Bild gezeichnet und die Seite hat es ausgelesen.',
  );
  await page.getByRole('button', { name: 'Bin ich wiederzuerkennen?' }).click();
  await expect(headline(page)).toHaveText(
    'Nicht wiedererkannt. Unser Server hat dieses Bild in der letzten Stunde nur aus diesem Tab gesehen.',
  );
  await expect(row(page, 'Aus diesem Tab gesendet')).toHaveText('1');
});
