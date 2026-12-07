import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ForgetButton } from '../../dossier/forget-button/forget-button';
import { LocaleService } from '../../i18n/locale.service';

@Component({
  selector: 'app-site-footer',
  imports: [ForgetButton],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  protected readonly text = inject(LocaleService).text;
}
