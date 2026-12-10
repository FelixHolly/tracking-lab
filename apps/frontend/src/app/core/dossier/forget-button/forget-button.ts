import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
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
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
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
      this.moveFocusToMessage();
    } finally {
      this.busy.set(false);
    }
  }

  // The button leaves the page, and focus must not be left on nothing. A visitor who has moved on keeps theirs.
  private moveFocusToMessage(): void {
    const focused = document.activeElement;
    if (
      focused !== document.body &&
      !this.host.nativeElement.contains(focused)
    ) {
      return;
    }
    afterNextRender(() => this.message().nativeElement.focus(), {
      injector: this.injector,
    });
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
