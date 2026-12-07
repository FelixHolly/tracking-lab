import { DossierFact } from '../../../core/dossier/dossier.model';
import { Collector, ExperimentResult } from '../experiment.model';
import { describeUserAgent } from './user-agent';

const REQUEST_DATA = '/api/experiments/request-data';

export interface RequestDataReadout {
  ipAddress: string;
  ipVersion: string;
  city?: string;
  countryCode?: string;
  network?: string;
  browser: string | null;
  system: string | null;
  userAgent: string;
  languages: readonly string[];
  globalPrivacyControl: boolean;
  cameFrom?: string;
}

/**
 * One ordinary request. The server answers with what it could read from it: the address the
 * request came from and the header lines the browser attached without being asked.
 */
export const collectRequestData: Collector<RequestDataReadout> = async ({
  fetch,
  signal,
}) => {
  try {
    const response = await fetch(REQUEST_DATA, { cache: 'no-store', signal });
    const answer: unknown = response.ok ? await response.json() : null;
    if (!isAnswer(answer)) {
      return failed();
    }
    const readout: RequestDataReadout = {
      ipAddress: answer.ipAddress,
      ipVersion: answer.ipVersion,
      ...known('city', answer.city),
      ...known('countryCode', answer.countryCode),
      ...known('network', answer.network),
      ...describeUserAgent(answer.userAgent),
      userAgent: answer.userAgent,
      languages: languageTags(answer.acceptLanguage),
      globalPrivacyControl: answer.globalPrivacyControl,
      ...known('cameFrom', previousSite()),
    };
    return {
      outcome: { kind: 'exposed', reason: 'request-read' },
      readout,
      facts: factsOf(readout),
      state: {},
    };
  } catch {
    return failed();
  }
};

interface Answer {
  ipAddress: string;
  ipVersion: string;
  city?: string;
  countryCode?: string;
  network?: string;
  userAgent: string;
  acceptLanguage: string;
  globalPrivacyControl: boolean;
}

function isAnswer(value: unknown): value is Answer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const answer = value as Record<string, unknown>;
  const optionalText = (key: string) =>
    answer[key] === undefined || typeof answer[key] === 'string';
  return (
    typeof answer['ipAddress'] === 'string' &&
    typeof answer['ipVersion'] === 'string' &&
    typeof answer['userAgent'] === 'string' &&
    typeof answer['acceptLanguage'] === 'string' &&
    typeof answer['globalPrivacyControl'] === 'boolean' &&
    optionalText('city') &&
    optionalText('countryCode') &&
    optionalText('network')
  );
}

// "de-DE,de;q=0.9,en;q=0.8" lists languages in order of preference; the weights add nothing here.
function languageTags(acceptLanguage: string): string[] {
  return acceptLanguage
    .split(',')
    .map((entry) => entry.split(';')[0].trim())
    .filter((tag) => tag !== '');
}

// The browser tells every page which page linked to it. Links within this site are left out.
function previousSite(): string | undefined {
  try {
    const { hostname } = new URL(document.referrer);
    return hostname === location.hostname ? undefined : hostname;
  } catch {
    return undefined;
  }
}

function known<K extends string>(
  key: K,
  value: string | undefined,
): Partial<Record<K, string>> {
  return value ? ({ [key]: value } as Record<K, string>) : {};
}

function factsOf(readout: RequestDataReadout): DossierFact[] {
  const place = [readout.city, readout.countryCode]
    .filter((part) => part !== undefined)
    .join(', ');
  const candidates: readonly (readonly [
    DossierFact['category'],
    DossierFact['key'],
    string | null | undefined,
  ])[] = [
    ['location', 'ip-address', readout.ipAddress],
    ['location', 'ip-location', place],
    ['location', 'network', readout.network],
    ['device', 'browser', readout.browser],
    ['device', 'system', readout.system],
    ['device', 'languages', readout.languages.join(', ')],
    ['journey', 'came-from', readout.cameFrom],
  ];
  return candidates.flatMap(([category, key, value]) =>
    value ? [{ category, key, value }] : [],
  );
}

function failed(): ExperimentResult<RequestDataReadout> {
  return {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state: {},
  };
}
