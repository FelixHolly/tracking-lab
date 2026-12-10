import { TestBed } from '@angular/core/testing';
import { ProseSection, ProseSectionView } from './prose-section';

describe('ProseSectionView', () => {
  async function render(section: ProseSection): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(ProseSectionView);
    fixture.componentRef.setInput('section', section);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows a heading and its paragraphs', async () => {
    const host = await render({ heading: 'Why', paragraphs: ['One.', 'Two.'] });
    expect(host.querySelector('h2')?.textContent).toBe('Why');
    expect(host.querySelectorAll('p').length).toBe(2);
    expect(host.querySelector('ol')).toBeNull();
    expect(host.querySelector('a')).toBeNull();
  });

  it('numbers a list when the section has one', async () => {
    const host = await render({
      heading: 'Rules',
      paragraphs: [],
      numbered: ['First', 'Second'],
    });
    expect(
      [...host.querySelectorAll('ol > li')].map((item) => item.textContent),
    ).toEqual(['First', 'Second']);
  });

  it('ends with the link when the section has one', async () => {
    const host = await render({
      heading: 'Code',
      paragraphs: ['Public.'],
      link: { label: 'Read it', url: 'https://example.org/code' },
    });
    const link = host.querySelector('a');
    expect(link?.textContent).toBe('Read it');
    expect(link?.getAttribute('href')).toBe('https://example.org/code');
  });
});
