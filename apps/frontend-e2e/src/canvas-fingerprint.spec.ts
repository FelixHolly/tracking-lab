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

/** Asks the server and resolves to the start of the count the answer belongs to. */
async function countAskedOf(
  page: Page,
  sentFromThisTab: number,
): Promise<number> {
  const answered = page.waitForResponse(
    (response) =>
      response.url().endsWith(SIGHTINGS) &&
      response.request().method() === 'POST',
  );
  await ask(page, sentFromThisTab);
  const { since } = (await (await answered).json()) as { since: number };
  return since;
}

/**
 * Every test of an engine shares the count of its picture. If that count ran out between the two
 * questions, the first window asks again and is the one that must be recognised.
 */
async function witnessOf(
  first: Page,
  second: Page,
  sameCount: boolean,
): Promise<Page> {
  if (sameCount) {
    return second;
  }
  await ask(first, 2);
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
      page.getByText('Sends the code of your picture to our server.'),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Draw again' }),
    ).toBeVisible();
    expect(calls).toEqual([]);
  });

  test('the question sends one request with the fingerprint only', async ({
    page,
    context,
  }) => {
    await withPicture(context, ownPicture());
    const calls = apiCalls(page);
    await draw(page);
    await ask(page, 1);
    expect(calls).toHaveLength(1);
    expect(calls[0].path).toBe(SIGHTINGS);
    expect(calls[0].body).toMatch(/^\{"fingerprint":"[0-9a-f]{64}"\}$/);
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
    const first = await countAskedOf(page, 1);
    const other = await otherWindow(browser, baseURL);
    await draw(other);
    const second = await countAskedOf(other, 1);
    const witness = await witnessOf(page, other, first === second);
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
