import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface ProseSection {
  heading: string;
  paragraphs: readonly string[];
  numbered?: readonly string[];
  link?: { label: string; url: string };
}

@Component({
  selector: 'app-prose-section',
  templateUrl: './prose-section.html',
  styleUrl: './prose-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProseSectionView {
  readonly section = input.required<ProseSection>();
}
