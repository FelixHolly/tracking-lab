import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { LocaleService } from '../../i18n/locale.service';
import { DossierStore } from '../dossier-store';
import { ForgetService } from '../forget';

type Forgotten = 'done' | 'partial';

@Component({
  selector: 'app-forget-button',
  templateUrl: './forget-button.html',
  styleUrl: './forget-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgetButton {
  private readonly dossier = inject(DossierStore);
  private readonly forgetService = inject(ForgetService);

  protected readonly text = inject(LocaleService).text;
  // Step 2 leaves a number in localStorage that an earlier tab may have put there.
  private readonly leftovers = signal(false);
  protected readonly hasEntries = computed(
    () => !this.dossier.isEmpty() || this.leftovers(),
  );

  constructor() {
    afterNextRender(() => this.leftovers.set(storageHoldsSomething()));
  }

  protected readonly busy = signal(false);
  protected readonly forgotten = signal<Forgotten | null>(null);

  protected async forget(): Promise<void> {
    if (this.busy()) {
      return;
    }
    this.busy.set(true);
    try {
      const failed = await this.forgetService.forgetEverything();
      this.leftovers.set(false);
      this.forgotten.set(failed.length > 0 ? 'partial' : 'done');
    } finally {
      this.busy.set(false);
    }
  }
}

function storageHoldsSomething(): boolean {
  try {
    return localStorage.length > 0;
  } catch {
    return false;
  }
}
