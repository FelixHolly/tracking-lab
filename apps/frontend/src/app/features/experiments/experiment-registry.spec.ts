import { LOCALES } from '../../core/i18n/locale';
import {
  TECHNIQUE_IDS,
  isTechniqueId,
} from '../../core/techniques/technique-id';
import { EXPERIMENTS, findExperiment } from './experiment-registry';
import { ExperimentContent, RegistryEntry } from './experiment.model';
import { withoutExperiment } from './testing/without-experiment';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const entries = Object.entries(EXPERIMENTS) as [string, RegistryEntry][];

const contents = async (entry: RegistryEntry): Promise<ExperimentContent[]> =>
  Promise.all(LOCALES.map((locale) => entry.content[locale]()));

const strings = (value: unknown): string[] =>
  typeof value === 'string'
    ? [value]
    : value && typeof value === 'object'
      ? Object.values(value).flatMap(strings)
      : [];

describe('experiment registry', () => {
  it('finds entries by id', async () => {
    for (const [id, entry] of entries) {
      expect(isTechniqueId(id)).toBe(true);
      expect(findExperiment(entry.definition.id)).toBe(entry);
    }
    await withoutExperiment('canvas-fingerprint', async () => {
      expect(findExperiment('canvas-fingerprint')).toBeUndefined();
    });
  });

  it('holds all eight steps of the path', () => {
    expect(entries.map(([id]) => id).sort()).toEqual([...TECHNIQUE_IDS].sort());
  });

  it.each(entries)('%s: the definition id matches its key', (id, entry) => {
    expect(entry.definition.id).toBe(id);
  });

  it.each(entries)(
    '%s: the definition has at least one source',
    (_id, entry) => {
      expect(entry.definition.sources.length).toBeGreaterThan(0);
    },
  );

  it.each(entries)('%s: dates are ISO dates', (_id, entry) => {
    expect(entry.definition.lastVerified).toMatch(ISO_DATE);
    for (const source of entry.definition.sources) {
      expect(source.publishedOn ?? source.accessedOn).toMatch(ISO_DATE);
      expect(source.accessedOn).toMatch(ISO_DATE);
      expect(source.url).toMatch(/^https:\/\//);
    }
    for (const result of entry.definition.verifiedBrowsers) {
      expect(result.verifiedOn).toMatch(ISO_DATE);
    }
  });

  it.each(entries)(
    '%s: every source id in a claim exists',
    async (_id, entry) => {
      const known = entry.definition.sources.map((source) => source.id);
      for (const content of await contents(entry)) {
        for (const claim of content.whoUsesIt) {
          expect(claim.sourceIds.length).toBeGreaterThan(0);
          for (const sourceId of claim.sourceIds) {
            expect(known).toContain(sourceId);
          }
        }
      }
    },
  );

  it.each(entries)(
    '%s: both locales have the same shape',
    async (_id, entry) => {
      const [english, german] = await contents(entry);
      expect(Object.keys(german.outcomes).sort()).toEqual(
        Object.keys(english.outcomes).sort(),
      );
      expect(german.intro.length).toBe(english.intro.length);
      expect(german.disclosure.length).toBe(english.disclosure.length);
      expect(german.howItWorks.length).toBe(english.howItWorks.length);
      expect(german.whoUsesIt.length).toBe(english.whoUsesIt.length);
      expect(german.protection.length).toBe(english.protection.length);
    },
  );

  it.each(entries)(
    '%s: both locales have the same labels',
    async (_id, entry) => {
      const [english, german] = await contents(entry);
      expect(Object.keys(german.labels ?? {}).sort()).toEqual(
        Object.keys(english.labels ?? {}).sort(),
      );
    },
  );

  it.each(entries)(
    '%s: the intro is at most two sentences',
    async (_id, entry) => {
      for (const content of await contents(entry)) {
        expect(content.intro.length).toBeLessThanOrEqual(2);
        for (const sentence of content.intro) {
          expect(sentence.match(/[.!?](\s|$)/g)?.length ?? 0).toBe(1);
        }
      }
    },
  );

  it.each(entries)('%s: no empty text and no em dash', async (_id, entry) => {
    for (const content of await contents(entry)) {
      for (const text of strings(content)) {
        expect(text.trim()).not.toBe('');
        expect(text).not.toMatch(/[–—]/);
      }
    }
  });
});
