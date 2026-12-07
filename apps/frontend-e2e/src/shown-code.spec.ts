import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from './fixtures';

const root = join(__dirname, '../../..');

const SHOWN_FILES = [
  'apps/frontend/src/app/features/experiments/etag/etag.collector.ts',
  'apps/backend/src/main/java/com/trackinglab/etag/EtagService.java',
];

test('the shown code is the code in the repository', async ({ page }) => {
  await page.goto('/en/lab/etag');
  await page.getByText('How it works, with the code', { exact: true }).click();
  const shown = await page.locator('app-code-block pre code').allTextContents();
  expect(shown).toEqual(
    SHOWN_FILES.map((path) => readFileSync(join(root, path), 'utf8')),
  );
});
