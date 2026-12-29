import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EightyEightComponent } from './eighty-eight.component';

const EXPECTED_SNIPPET =
  '<a href="https://irisnk.me/"><img src="https://irisnk.me/88x31/irisnk.png" alt="irisnk" width="88" height="31"></a>';

describe('EightyEightComponent', () => {
  let fixture: ComponentFixture<EightyEightComponent>;
  let host: HTMLElement;
  let originalClipboard: PropertyDescriptor | undefined;

  beforeEach(async () => {
    originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

    await TestBed.configureTestingModule({
      imports: [EightyEightComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EightyEightComponent);
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    jest.useRealTimers();
    if (originalClipboard) {
      Object.defineProperty(navigator, 'clipboard', originalClipboard);
    } else {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  it('omits href on unlinked badges instead of rendering empty self-links', () => {
    const emptyHrefs = Array.from(host.querySelectorAll<HTMLAnchorElement>('a.eighty-eight')).filter(
      (link) => link.getAttribute('href') === '',
    );
    expect(emptyHrefs).toHaveLength(0);
  });

  it('renders the irisnk.png badge as a copy button rather than a link', () => {
    expect(host.querySelector('button.eighty-eight.self-badge img[src="/88x31/irisnk.png"]')).not.toBeNull();
    expect(host.querySelector('a.eighty-eight img[src="/88x31/irisnk.png"]')).toBeNull();
  });

  it('copies the link-back HTML snippet and clears the Copied! overlay after 1500ms', async () => {
    jest.useFakeTimers();
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const selfButton = host.querySelector<HTMLButtonElement>('button.eighty-eight.self-badge');
    selfButton?.click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledWith(EXPECTED_SNIPPET);
    expect(host.querySelector('.copied-overlay')?.textContent?.trim()).toBe('Copied!');

    jest.advanceTimersByTime(1500);
    fixture.detectChanges();

    expect(host.querySelector('.copied-overlay')).toBeNull();
  });

  it('does not show the Copied! overlay when clipboard write fails', async () => {
    const writeText = jest.fn().mockRejectedValue(new Error('Clipboard unavailable'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const selfButton = host.querySelector<HTMLButtonElement>('button.eighty-eight.self-badge');
    selfButton?.click();
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledWith(EXPECTED_SNIPPET);
    expect(host.querySelector('.copied-overlay')).toBeNull();
  });
});
