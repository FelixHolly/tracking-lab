import { randomInt } from 'node:crypto';
import { BrowserContext, Locator, Page, expect } from '@playwright/test';

export const DRAWN =
  'Your browser drew this picture and let this page read it.';
export const RECOGNISED =
  'Recognised. Our server has seen exactly this picture before, outside this tab.';
export const NOT_RECOGNISED =
  'Not recognised. In the last hour our server saw this picture only from this tab.';

export const ownPicture = (): number => randomInt(2 ** 32);

/**
 * Every test of one engine draws the same picture, and the server counts them all together.
 * This makes the windows of a context read a picture that depends on the given value instead.
 */
export async function withPicture(
  context: BrowserContext,
  value: number,
): Promise<void> {
  await context.addInitScript((salt) => {
    const read = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (
      ...area: Parameters<typeof read>
    ) {
      const image = read.apply(this, area);
      new DataView(image.data.buffer).setUint32(0, salt);
      return image;
    };
  }, value);
}

export const row = (page: Page, label: string): Locator =>
  page.locator('.fact', { hasText: label }).locator('dd');

export async function draw(page: Page): Promise<void> {
  await page.goto('/en/lab/canvas-fingerprint');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await expect(page.locator('.headline')).toHaveText(DRAWN);
}

/** Presses the second button and waits until this tab's count shows the new sighting. */
export async function ask(page: Page, sentFromThisTab: number): Promise<void> {
  await page.getByRole('button', { name: 'Can I be recognised?' }).click();
  await expect(row(page, 'Sent from this tab')).toHaveText(
    String(sentFromThisTab),
  );
}
