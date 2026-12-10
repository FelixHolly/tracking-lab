import { TestBed } from '@angular/core/testing';
import { RunsInFlight } from './runs-in-flight';

describe('RunsInFlight', () => {
  it('is idle until a run starts and again when it has ended', async () => {
    const runs = TestBed.inject(RunsInFlight);
    expect(runs.idle).toBe(true);
    let end!: () => void;
    const run = runs.track(new Promise<void>((done) => (end = done)));
    expect(runs.idle).toBe(false);
    end();
    await run;
    await Promise.resolve();
    expect(runs.idle).toBe(true);
  });

  it('is settled at once when nothing runs', async () => {
    await expect(
      TestBed.inject(RunsInFlight).settled(),
    ).resolves.toBeUndefined();
  });

  it('hands the run back unchanged', async () => {
    const runs = TestBed.inject(RunsInFlight);
    await expect(runs.track(Promise.resolve('result'))).resolves.toBe('result');
  });

  it('is settled only when every tracked run has ended', async () => {
    const runs = TestBed.inject(RunsInFlight);
    let endFirst!: () => void;
    let endSecond!: () => void;
    void runs.track(new Promise<void>((done) => (endFirst = done)));
    void runs.track(new Promise<void>((done) => (endSecond = done)));
    let settled = false;
    const waiting = runs.settled().then(() => (settled = true));

    endFirst();
    await new Promise((done) => setTimeout(done));
    expect(settled).toBe(false);

    endSecond();
    await waiting;
    expect(settled).toBe(true);
  });

  it('waits for a run that started while it was waiting', async () => {
    const runs = TestBed.inject(RunsInFlight);
    let endFirst!: () => void;
    let endSecond!: () => void;
    void runs.track(new Promise<void>((done) => (endFirst = done)));
    let settled = false;
    const waiting = runs.settled().then(() => (settled = true));
    void runs.track(new Promise<void>((done) => (endSecond = done)));

    endFirst();
    await new Promise((done) => setTimeout(done));
    expect(settled).toBe(false);

    endSecond();
    await waiting;
    expect(settled).toBe(true);
  });

  it('says that the visitor is forgetting only while that waits for the runs', async () => {
    const runs = TestBed.inject(RunsInFlight);
    let end!: () => void;
    void runs.track(new Promise<void>((done) => (end = done)));
    expect(runs.forgetting).toBe(false);
    const waiting = runs.settledForForgetting();
    expect(runs.forgetting).toBe(true);
    end();
    await waiting;
    expect(runs.forgetting).toBe(false);
  });
});
