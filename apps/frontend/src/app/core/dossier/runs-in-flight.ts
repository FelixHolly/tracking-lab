import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class RunsInFlight {
  private readonly running = new Set<Promise<unknown>>();
  private waitingToForget = 0;

  get idle(): boolean {
    return this.running.size === 0;
  }

  /** True while "forget everything" waits for the runs, which must then not start a trip. */
  get forgetting(): boolean {
    return this.waitingToForget > 0;
  }

  track<T>(run: Promise<T>): Promise<T> {
    this.running.add(run);
    const ended = () => this.running.delete(run);
    run.then(ended, ended);
    return run;
  }

  async settled(): Promise<void> {
    while (!this.idle) {
      await Promise.allSettled([...this.running]);
    }
  }

  async settledForForgetting(): Promise<void> {
    this.waitingToForget++;
    try {
      await this.settled();
    } finally {
      this.waitingToForget--;
    }
  }
}
