import { TECHNIQUE_IDS, isTechniqueId } from './technique-id';

describe('technique ids', () => {
  it('lists the eight techniques in path order', () => {
    expect(TECHNIQUE_IDS).toEqual([
      'request-data',
      'first-party-storage',
      'tracking-pixel',
      'third-party-cookie',
      'link-decoration',
      'etag',
      'cookie-respawning',
      'canvas-fingerprint',
    ]);
  });

  it('recognises known ids only', () => {
    expect(isTechniqueId('etag')).toBe(true);
    expect(isTechniqueId('nope')).toBe(false);
    expect(isTechniqueId('')).toBe(false);
  });
});
