import { Injectable } from '@angular/core';

/** The experiment runs that have started and not yet ended, so that forgetting can wait for them. */
@Injectable({ providedIn: 'root' })
export class RunsInFlight {
  private readonly running = new Set<Promise<unknown>>();

  track<T>(run: Promise<T>): Promise<T> {
    this.running.add(run);
    const ended = () => this.running.delete(run);
    run.then(ended, ended);
    return run;
  }

  get idle(): boolean {
    return this.running.size === 0;
  }

  async settled(): Promise<void> {
    await Promise.allSettled([...this.running]);
  }
}
