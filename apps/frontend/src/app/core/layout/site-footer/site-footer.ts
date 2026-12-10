import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SOURCE_URL } from '../../config/site';
import { ForgetButton } from '../../dossier/forget-button/forget-button';
import { LocaleService } from '../../i18n/locale.service';

@Component({
  selector: 'app-site-footer',
  imports: [ForgetButton, RouterLink, RouterLinkActive],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  private readonly localeService = inject(LocaleService);

  protected readonly locale = this.localeService.locale;
  protected readonly text = this.localeService.text;
  protected readonly sourceUrl = SOURCE_URL;
}
