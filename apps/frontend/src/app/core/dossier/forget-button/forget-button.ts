import {
  ChangeDetectionStrategy,
  Component,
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
  protected readonly hasEntries = computed(
    () => this.dossier.entries().length > 0,
  );
  protected readonly busy = signal(false);
  protected readonly forgotten = signal<Forgotten | null>(null);

  protected async forget(): Promise<void> {
    if (this.busy()) {
      return;
    }
    this.busy.set(true);
    try {
      const failed = await this.forgetService.forgetEverything();
      this.forgotten.set(failed.length > 0 ? 'partial' : 'done');
    } finally {
      this.busy.set(false);
    }
  }
}
