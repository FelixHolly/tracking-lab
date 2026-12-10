import { ProseSection } from '../../../shared/prose-section/prose-section';

export interface PrivacyContent {
  title: string;
  lead: string;
  before: ProseSection;
  experiments: {
    heading: string;
    intro: string;
    /** Introduces the box of a second button. {label} is the button's text. */
    furtherButton: string;
  };
  after: readonly ProseSection[];
}
