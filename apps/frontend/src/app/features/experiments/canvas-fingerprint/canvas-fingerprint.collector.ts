import { DossierFact } from '../../../core/dossier/dossier.model';
import {
  Collector,
  ExperimentResult,
  TechniqueState,
} from '../experiment.model';

const SIGHTINGS = '/api/experiments/canvas-fingerprint/sightings';
const WIDTH = 280;
const HEIGHT = 80;
const TEXT = 'Cwm fjordbank glyphs vext quiz';
const TAB = /^[A-Za-z0-9_-]{22}$/;

export interface CanvasFingerprintReadout {
  /** What the browser returned for the picture, as a data address for showing it. */
  image: string | null;
  fingerprint: string | null;
  /** Set only when a second read of the same picture gave other bytes. */
  secondFingerprint: string | null;
  /** Sightings from outside this tab in the last hour. Null until the server was asked. */
  seenElsewhere: number | null;
  seenFromThisTab: number;
}

interface Picture {
  image: string | null;
  first: string;
  second: string;
}

type Result = ExperimentResult<CanvasFingerprintReadout>;

/**
 * Every device draws the same instructions a little differently. The picture is drawn out of
 * sight, and its bytes are turned into a short code that can serve as a number for your device.
 */
export const collectCanvasFingerprint: Collector<
  CanvasFingerprintReadout
> = async ({ fetch, state, signal, action, keep }) => {
  const picture = await drawAndRead();
  if (picture === null) {
    return blocked(state);
  }
  if (picture.second !== picture.first) {
    return changing(picture, state);
  }
  if (action !== 'recognise') {
    return drawn(picture, state);
  }
  const asking = {
    ...state,
    tab: TAB.test(state['tab'] ?? '') ? state['tab'] : randomNumber(),
    [picture.first]: state[picture.first] ?? '0',
  };
  // The server may count a question whose answer never arrives. Kept first, the tab still
  // knows its number then, and forgetting can take that sighting off.
  keep(asking);
  try {
    return compared(
      picture,
      await askServer(picture.first, asking.tab, fetch, signal),
      asking,
    );
  } catch {
    return failed(asking);
  }
};

async function drawAndRead(): Promise<Picture | null> {
  try {
    const canvas = newCanvas();
    const pen = canvas.getContext('2d');
    const untouched = newCanvas().getContext('2d');
    if (!pen || !untouched) {
      return null;
    }
    draw(pen);
    const first = await fingerprintOf(pen);
    const second = await fingerprintOf(pen);
    // Some browsers hand out a blank picture instead of the real one.
    if (first === (await fingerprintOf(untouched))) {
      return null;
    }
    return { image: imageOf(canvas), first, second };
  } catch {
    return null;
  }
}

function newCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  return canvas;
}

// Text in two typefaces, an emoji and blended shapes: fonts, the system's emoji and the
// graphics hardware each leave their mark on the result.
function draw(pen: CanvasRenderingContext2D): void {
  pen.fillStyle = '#f60';
  pen.fillRect(100, 5, 80, 30);
  pen.fillStyle = '#069';
  pen.font = '16px Arial';
  pen.fillText(`${TEXT} \u{1F603}`, 4, 28);
  pen.fillStyle = 'rgba(102, 204, 0, 0.7)';
  pen.font = '18px Times New Roman';
  pen.fillText(TEXT, 8, 56);
  pen.globalCompositeOperation = 'multiply';
  for (const [colour, x] of [
    ['#f0f', 200],
    ['#0ff', 225],
    ['#ff0', 212],
  ] as const) {
    pen.fillStyle = colour;
    pen.beginPath();
    pen.arc(x, 50, 22, 0, Math.PI * 2);
    pen.fill();
  }
}

async function fingerprintOf(pen: CanvasRenderingContext2D): Promise<string> {
  const pixels = pen.getImageData(0, 0, WIDTH, HEIGHT).data;
  const digest = await crypto.subtle.digest('SHA-256', pixels);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function imageOf(canvas: HTMLCanvasElement): string | null {
  try {
    return canvas.toDataURL();
  } catch {
    return null;
  }
}

interface Answer {
  seenElsewhere: number;
  fromThisTab: number;
}

/** Only the second button gets here. The code leaves the browser; the picture does not. */
async function askServer(
  fingerprint: string,
  tab: string,
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<Answer> {
  const response = await fetcher(SIGHTINGS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fingerprint, tab }),
    cache: 'no-store',
    signal,
  });
  const answer: unknown = response.ok ? await response.json() : null;
  if (!isAnswer(answer)) {
    throw new Error('no answer');
  }
  return answer;
}

// The server counts every sighting of this picture, per tab. What this tab sent itself proves
// nothing, so only sightings from somewhere else count as being recognised.
function compared(
  picture: Picture,
  { seenElsewhere, fromThisTab }: Answer,
  state: TechniqueState,
): Result {
  const recognised = seenElsewhere > 0 || state['recognised'] === picture.first;
  return {
    outcome: {
      kind: recognised ? 'exposed' : 'inconclusive',
      reason:
        seenElsewhere > 0
          ? 'recognised'
          : recognised
            ? 'recognised-earlier'
            : 'only-this-tab',
    },
    readout: readoutOf(picture, seenElsewhere, fromThisTab),
    facts: recognised ? [identifier(picture.first)] : [],
    state: {
      ...state,
      [picture.first]: String(fromThisTab),
      ...(recognised ? { recognised: picture.first } : {}),
    },
    offers: 'recognise',
  };
}

function drawn(picture: Picture, state: TechniqueState): Result {
  const recognised = state['recognised'] === picture.first;
  return {
    outcome: { kind: recognised ? 'exposed' : 'inconclusive', reason: 'drawn' },
    readout: readoutOf(picture, null, ownSightings(picture.first, state)),
    facts: recognised ? [identifier(picture.first)] : [],
    state,
    offers: 'recognise',
  };
}

function changing(picture: Picture, state: TechniqueState): Result {
  return {
    outcome: { kind: 'protected', reason: 'changes-every-read' },
    readout: {
      ...readoutOf(picture, null, ownSightings(picture.first, state)),
      secondFingerprint: picture.second,
    },
    facts: [{ category: 'defence', key: 'canvas-noise', value: '' }],
    state,
  };
}

function blocked(state: TechniqueState): Result {
  return {
    outcome: { kind: 'protected', reason: 'read-blocked' },
    readout: {
      image: null,
      fingerprint: null,
      secondFingerprint: null,
      seenElsewhere: null,
      seenFromThisTab: 0,
    },
    facts: [{ category: 'defence', key: 'canvas-read-blocked', value: '' }],
    state,
  };
}

function failed(state: TechniqueState): Result {
  return {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state,
  };
}

function readoutOf(
  picture: Picture,
  seenElsewhere: number | null,
  seenFromThisTab: number,
): CanvasFingerprintReadout {
  return {
    image: picture.image,
    fingerprint: picture.first,
    secondFingerprint: null,
    seenElsewhere,
    seenFromThisTab,
  };
}

function ownSightings(fingerprint: string, state: TechniqueState): number {
  const sightings = Number(state[fingerprint]);
  return Number.isInteger(sightings) && sightings > 0 ? sightings : 0;
}

function isAnswer(value: unknown): value is Answer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const { seenElsewhere, fromThisTab } = value as Record<string, unknown>;
  return (
    typeof seenElsewhere === 'number' &&
    seenElsewhere >= 0 &&
    typeof fromThisTab === 'number' &&
    fromThisTab >= 1
  );
}

function randomNumber(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function identifier(fingerprint: string): DossierFact {
  return {
    category: 'identifier',
    key: 'canvas-picture',
    value: `${fingerprint.slice(0, 8)}...`,
  };
}
