import { Locale } from './locale';
import { UI_TEXT_DE } from './ui-text.de';
import { UI_TEXT_EN } from './ui-text.en';
import { UiText } from './ui-text.model';

export const UI_TEXT = { en: UI_TEXT_EN, de: UI_TEXT_DE } satisfies Record<
  Locale,
  UiText
>;
