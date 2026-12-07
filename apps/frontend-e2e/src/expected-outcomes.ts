export type Engine = 'chromium' | 'firefox' | 'webkit';

export type ExpectedOutcome = 'exposed' | 'protected' | 'inconclusive';

// What each engine does with its default settings. A change here is a finding about a browser.
export const EXPECTED_OUTCOMES: Record<
  Engine,
  Partial<Record<string, ExpectedOutcome>>
> = {
  chromium: { etag: 'exposed' },
  firefox: { etag: 'exposed' },
  webkit: { etag: 'exposed' },
};

export function expectedOutcome(
  engine: string,
  technique: string,
): ExpectedOutcome {
  const outcome = EXPECTED_OUTCOMES[engine as Engine]?.[technique];
  if (!outcome) {
    throw new Error(`No expected outcome for ${technique} in ${engine}`);
  }
  return outcome;
}
