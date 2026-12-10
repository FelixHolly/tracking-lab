import { ProseSection } from '../../shared/prose-section/prose-section';

export interface AboutContent {
  title: string;
  lead: string;
  sections: readonly ProseSection[];
}
