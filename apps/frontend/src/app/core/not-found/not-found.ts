import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../i18n/locale.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1>{{ text().notFound.title }}</h1>
    <p>
      <a [routerLink]="['/', locale()]">{{ text().notFound.home }}</a>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  private readonly localeService = inject(LocaleService);

  protected readonly locale = this.localeService.locale;
  protected readonly text = this.localeService.text;
}
