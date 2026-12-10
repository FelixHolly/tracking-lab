import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProseSectionView } from '../../../shared/prose-section/prose-section';
import { AboutContent } from '../about.content';

@Component({
  selector: 'app-about-page',
  imports: [ProseSectionView],
  template: `
    <h1>{{ content().title }}</h1>
    <p class="lead">{{ content().lead }}</p>
    @for (section of content().sections; track section.heading) {
      <app-prose-section [section]="section" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  readonly content = input.required<AboutContent>();
}
