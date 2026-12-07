import { TestBed } from '@angular/core/testing';
import { CodeBlock } from './code-block';

describe('CodeBlock', () => {
  function render(code: string): HTMLElement {
    const fixture = TestBed.createComponent(CodeBlock);
    fixture.componentRef.setInput('code', code);
    fixture.componentRef.setInput('language', 'typescript');
    fixture.componentRef.setInput('caption', 'Runs in your browser: demo.ts');
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the code as text, not markup', () => {
    const code = '<script>alert(1)</script>\n  const a = 1;\n';
    const host = render(code);
    expect(host.querySelector('script')).toBeNull();
    expect(host.querySelector('pre code')?.textContent).toBe(code);
  });

  it('is reachable by keyboard', () => {
    expect(render('x').querySelector('pre')?.getAttribute('tabindex')).toBe(
      '0',
    );
  });

  it('shows the caption', () => {
    const host = render('x');
    expect(host.querySelector('figure figcaption')?.textContent?.trim()).toBe(
      'Runs in your browser: demo.ts',
    );
  });
});
