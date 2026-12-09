import { TECHNIQUE_IDS } from '../../core/techniques/technique-id';
import { LAB_PATH, actOf, isLastStep, nextAvailable, stepOf } from './lab-path';

describe('lab path', () => {
  it('covers all eight techniques once, in order', () => {
    expect(LAB_PATH.flatMap((act) => act.steps)).toEqual([...TECHNIQUE_IDS]);
  });

  it('splits into acts of two, three and three steps', () => {
    expect(LAB_PATH.map((act) => [act.id, act.steps.length])).toEqual([
      ['every-site', 2],
      ['who-else', 3],
      ['not-enough', 3],
    ]);
  });

  it('knows the step and act of a technique', () => {
    expect(stepOf('request-data')).toBe(1);
    expect(stepOf('etag')).toBe(6);
    expect(stepOf('canvas-fingerprint')).toBe(8);
    expect(actOf('etag')).toBe('not-enough');
    expect(actOf('tracking-pixel')).toBe('who-else');
  });

  it('finds the next step that exists and stops after the last', () => {
    const exists = (id: string) => id === 'request-data' || id === 'etag';
    expect(nextAvailable('request-data', exists)).toBe('etag');
    expect(nextAvailable('etag', exists)).toBeUndefined();
    expect(nextAvailable('canvas-fingerprint', () => true)).toBeUndefined();
  });

  it('knows the last step of the path', () => {
    expect(isLastStep('canvas-fingerprint')).toBe(true);
    expect(isLastStep('cookie-respawning')).toBe(false);
    expect(isLastStep('request-data')).toBe(false);
  });
});
