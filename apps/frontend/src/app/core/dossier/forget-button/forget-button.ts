import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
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
  private readonly message =
    viewChild.required<ElementRef<HTMLElement>>('message');

  protected readonly text = inject(LocaleService).text;
  // Steps 2 and 7 leave a number in the browser that an earlier tab may have put there.
  private readonly leftovers = signal(false);
  protected readonly hasEntries = computed(
    () => !this.dossier.isEmpty() || this.leftovers(),
  );

  constructor() {
    afterNextRender(() => this.leftovers.set(browserHoldsSomething()));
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
      // The button is about to leave the page; focus must not be left on nothing.
      this.message().nativeElement.focus();
    } finally {
      this.busy.set(false);
    }
  }
}

// The only cookie a script can see on this site is the one step 7 writes.
function browserHoldsSomething(): boolean {
  try {
    return localStorage.length > 0 || document.cookie !== '';
  } catch {
    return document.cookie !== '';
  }
}
