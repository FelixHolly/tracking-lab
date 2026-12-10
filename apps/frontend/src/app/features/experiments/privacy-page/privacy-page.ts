import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../../core/i18n/locale.service';
import { ProseSectionView } from '../../../shared/prose-section/prose-section';
import { PrivacyPageData } from './privacy.resolver';

@Component({
  selector: 'app-privacy-page',
  imports: [ProseSectionView, RouterLink],
  templateUrl: './privacy-page.html',
  styleUrl: './privacy-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacyPage {
  readonly page = input.required<PrivacyPageData>();

  protected readonly locale = inject(LocaleService).locale;
}
