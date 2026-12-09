export type Engine = 'chromium' | 'firefox' | 'webkit';

export type ExpectedOutcome = 'exposed' | 'protected' | 'inconclusive';

// What each engine does as Playwright starts it. A change here is a finding about a browser.
// WebKit runs like a private window, which keeps no HTTP cache; a normal window is exposed.
// WebKit also refuses cookies from other sites, as Safari does.
export const EXPECTED_OUTCOMES: Record<
  Engine,
  Partial<Record<string, ExpectedOutcome>>
> = {
  chromium: {
    etag: 'exposed',
    'first-party-storage': 'exposed',
    'tracking-pixel': 'exposed',
    'third-party-cookie': 'exposed',
    'link-decoration': 'exposed',
    'cookie-respawning': 'exposed',
    'canvas-fingerprint': 'exposed',
  },
  firefox: {
    etag: 'exposed',
    'first-party-storage': 'exposed',
    'tracking-pixel': 'exposed',
    'third-party-cookie': 'exposed',
    'link-decoration': 'exposed',
    'cookie-respawning': 'exposed',
    'canvas-fingerprint': 'exposed',
  },
  webkit: {
    etag: 'protected',
    'first-party-storage': 'exposed',
    'tracking-pixel': 'exposed',
    'third-party-cookie': 'protected',
    'link-decoration': 'exposed',
    'cookie-respawning': 'exposed',
    'canvas-fingerprint': 'exposed',
  },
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
