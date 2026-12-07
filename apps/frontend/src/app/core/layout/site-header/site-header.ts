import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DossierStore } from '../../dossier/dossier-store';
import { SITE_NAME } from '../../config/site';
import { LOCALES } from '../../i18n/locale';
import { LocaleService } from '../../i18n/locale.service';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  private readonly dossier = inject(DossierStore);
  private readonly localeService = inject(LocaleService);
  private readonly router = inject(Router);

  protected readonly siteName = SITE_NAME;
  protected readonly locale = this.localeService.locale;
  protected readonly text = this.localeService.text;

  protected readonly entryCount = computed(() => this.dossier.entries().length);

  protected readonly languages = computed(() =>
    LOCALES.map((locale) => ({
      locale,
      name: this.text().languageNames[locale],
      link: this.router.parseUrl(this.localeService.pathIn(locale)),
      current: locale === this.locale(),
    })),
  );
}
