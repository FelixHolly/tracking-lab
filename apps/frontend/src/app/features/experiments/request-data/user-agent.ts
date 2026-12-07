export interface UserAgentSummary {
  browser: string | null;
  system: string | null;
}

// Order matters: Edge also says Chrome, Chrome also says Safari, iPhones also say Mac OS X.
const BROWSERS: readonly (readonly [string, RegExp])[] = [
  ['Firefox', /Firefox\/|FxiOS\//],
  ['Edge', /Edg(e|A|iOS)?\//],
  ['Chrome', /Chrome\/|CriOS\//],
  ['Safari', /Safari\//],
];

const SYSTEMS: readonly (readonly [string, RegExp])[] = [
  ['Android', /Android/],
  ['iOS', /iPhone|iPad|iPod/],
  ['Windows', /Windows/],
  ['macOS', /Macintosh|Mac OS X/],
  ['Linux', /Linux/],
];

const firstMatch = (
  options: readonly (readonly [string, RegExp])[],
  userAgent: string,
): string | null =>
  options.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? null;

export function describeUserAgent(userAgent: string): UserAgentSummary {
  return {
    browser: firstMatch(BROWSERS, userAgent),
    system: firstMatch(SYSTEMS, userAgent),
  };
}
