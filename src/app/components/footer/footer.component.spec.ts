import { TestBed } from '@angular/core/testing';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
    document.documentElement.classList.remove('theme-transitioning');
  });

  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
    document.documentElement.classList.remove('theme-transitioning');
  });

  it('links to the commit it was built from', async () => {
    await TestBed.configureTestingModule({ imports: [FooterComponent] }).compileComponents();
    const fixture = TestBed.createComponent(FooterComponent);
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a.shasum');
    expect(link?.getAttribute('href')).toContain('git.elrant.team/irisnk/webbed-site/commit/');
  });

  it('toggles between Mocha and Latte themes and updates button text and aria-label', async () => {
    await TestBed.configureTestingModule({ imports: [FooterComponent] }).compileComponents();
    const fixture = TestBed.createComponent(FooterComponent);
    await fixture.whenStable();

    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button.theme-link');
    expect(button).not.toBeNull();
    expect(button?.textContent?.trim()).toBe('Switch to Latte');
    expect(button?.getAttribute('aria-label')).toBe('Switch to Latte light theme');

    button?.click();
    await fixture.whenStable();

    expect(button?.textContent?.trim()).toBe('Switch to Mocha');
    expect(button?.getAttribute('aria-label')).toBe('Switch to Mocha dark theme');

    button?.click();
    await fixture.whenStable();

    expect(button?.textContent?.trim()).toBe('Switch to Latte');
    expect(button?.getAttribute('aria-label')).toBe('Switch to Latte light theme');
  });
});
