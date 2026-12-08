import { Page, Response } from '@playwright/test';

const RUN_LABEL = {
  en: 'Run this on my browser',
  de: 'In meinem Browser ausführen',
} as const;

// How often the tracker's script reports from one page.
const REPORTS: Record<string, number> = {
  'third-party-cookie': 2,
  'link-decoration': 1,
};

function trackerAnswered(page: Page, technique: string): Promise<Response> {
  let answered = 0;
  return page.waitForResponse(
    (response) =>
      response.url().includes(`/${technique}/seen.gif`) &&
      ++answered === REPORTS[technique],
  );
}

/**
 * Presses run on the technique's page. Resolves to the run id once the news page has loaded
 * and, unless told otherwise, the tracker has answered every request that page makes.
 */
export async function startTrip(
  page: Page,
  technique: string,
  lang: 'en' | 'de' = 'en',
  waitForTracker = true,
): Promise<string> {
  await page.goto(`/${lang}/lab/${technique}`);
  const settled = waitForTracker ? trackerAnswered(page, technique) : null;
  await page.getByRole('button', { name: RUN_LABEL[lang] }).click();
  await page.waitForURL(/\/article\?/);
  await settled;
  return new URL(page.url()).searchParams.get('run') ?? '';
}

/** Follows a link of the trip and waits for the next page and, on the shop, for the tracker. */
export async function follow(
  page: Page,
  linkSelector: '#to-shop' | '#to-lab',
  technique: string,
  waitForTracker = true,
): Promise<void> {
  const toShop = linkSelector === '#to-shop';
  const settled =
    toShop && waitForTracker ? trackerAnswered(page, technique) : null;
  await page.locator(linkSelector).click();
  await page.waitForURL(toShop ? /\/product\?/ : /\/lab\/[a-z-]+$/);
  await settled;
}
