import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
import { HOSTS, expect, test } from './fixtures';
import { PAGES } from './pages';
import { follow, startTrip } from './trip';

const WCAG_22_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const SCHEMES = ['light', 'dark'] as const;

async function expectNoViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(WCAG_22_AA)
    .analyze();
  expect(
    violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((node) => node.target.join(' ')),
    })),
  ).toEqual([]);
}

async function seedDossier(page: Page): Promise<void> {
  await page.goto('/en/');
  await page
    .getByRole('button', { name: 'Show me what this site can see' })
    .click();
  await expect(page.locator('app-experiment-runner')).toHaveAttribute(
    'data-outcome',
    'exposed',
  );
  await page.goto('/en/lab/etag');
  await page.getByRole('button', { name: 'Run this on my browser' }).click();
  await expect(page.locator('app-experiment-runner')).toHaveAttribute(
    'data-outcome',
    /exposed|protected/,
  );
}

test.describe('accessibility', () => {
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'the rules do not depend on the engine',
  );

  for (const scheme of SCHEMES) {
    test.describe(`${scheme} scheme`, () => {
      test.use({ colorScheme: scheme });

      for (const path of PAGES) {
        test(`${path} has no violations`, async ({ page }) => {
          await page.goto(path);
          await expectNoViolations(page);
        });
      }

      test('the open sections of an experiment have no violations', async ({
        page,
      }) => {
        await page.goto('/en/lab/etag');
        for (const summary of await page.locator('summary').all()) {
          await summary.click();
        }
        await expectNoViolations(page);
      });

      test('an experiment page after a run has no violations', async ({
        page,
      }) => {
        await seedDossier(page);
        await expectNoViolations(page);
      });

      test('the German home page after a run has no violations', async ({
        page,
      }) => {
        await page.goto('/de/');
        await page
          .getByRole('button', { name: 'Zeig mir, was diese Seite sehen kann' })
          .click();
        await expect(page.locator('app-experiment-runner')).toHaveAttribute(
          'data-outcome',
          'exposed',
        );
        await expectNoViolations(page);
      });

      for (const technique of ['first-party-storage', 'tracking-pixel']) {
        test(`${technique} after a run has no violations`, async ({ page }) => {
          await page.goto(`/en/lab/${technique}`);
          await page
            .getByRole('button', { name: 'Run this on my browser' })
            .click();
          await expect(page.locator('app-experiment-runner')).toHaveAttribute(
            'data-outcome',
            /.+/,
          );
          await expectNoViolations(page);
        });
      }

      for (const technique of ['third-party-cookie', 'link-decoration']) {
        for (const lang of ['en', 'de'] as const) {
          test(`the ${technique} trip in ${lang} has no violations on any page`, async ({
            page,
          }) => {
            await startTrip(page, technique, lang);
            await expectNoViolations(page);
            await follow(page, '#to-shop', technique);
            await expectNoViolations(page);
            await follow(page, '#to-lab', technique);
            await expect(page.locator('app-experiment-runner')).toHaveAttribute(
              'data-outcome',
              /.+/,
            );
            await expectNoViolations(page);
          });
        }
      }

      for (const host of [HOSTS.news, HOSTS.shop, HOSTS.tracker]) {
        test(`the explanation page of ${host} has no violations`, async ({
          page,
        }) => {
          await page.goto(`${host}/`);
          await expectNoViolations(page);
        });
      }

      test('the open sections of a trip experiment have no violations', async ({
        page,
      }) => {
        await page.goto('/en/lab/link-decoration');
        for (const summary of await page.locator('summary').all()) {
          await summary.click();
        }
        await expectNoViolations(page);
      });

      test('the dossier with two entries has no violations', async ({
        page,
      }) => {
        await seedDossier(page);
        await page.goto('/en/dossier');
        await expect(page.locator('.folder')).toBeVisible();
        await expectNoViolations(page);
      });
    });
  }
});
