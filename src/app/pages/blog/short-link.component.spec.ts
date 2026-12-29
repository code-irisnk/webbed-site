import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShortLinkComponent } from './short-link.component';

describe('ShortLinkComponent', () => {
  let fixture: ComponentFixture<ShortLinkComponent>;
  let host: HTMLElement;
  let writeText: jest.Mock<Promise<void>, [string]>;
  let originalClipboard: Clipboard | undefined;

  beforeEach(async () => {
    originalClipboard = navigator.clipboard;
    writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [ShortLinkComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ShortLinkComponent);
    fixture.componentRef.setInput('slug', 'hello-world');
    await fixture.whenStable();
    host = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    jest.useRealTimers();
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
    });
  });

  it('renders a short-link button with initial status text', () => {
    const button = host.querySelector('button.short-link');
    expect(button).not.toBeNull();
    expect(button?.getAttribute('type')).toBe('button');
    expect(button?.classList.contains('copied')).toBe(false);

    const status = button?.querySelector('span.sr-only[role="status"]');
    expect(status?.textContent?.trim()).toBe('Copy short link');
  });

  it('copies the short link to the clipboard and toggles the copied state for 1500ms', async () => {
    jest.useFakeTimers();

    const button = host.querySelector('button.short-link') as HTMLButtonElement;
    const status = button.querySelector('span.sr-only[role="status"]') as HTMLElement;

    button.click();
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith('https://blog.irisnk.me/hello-world');
    expect(button.classList.contains('copied')).toBe(true);
    expect(status.textContent?.trim()).toBe('Short link copied');

    jest.advanceTimersByTime(1500);
    fixture.detectChanges();

    expect(button.classList.contains('copied')).toBe(false);
    expect(status.textContent?.trim()).toBe('Copy short link');
  });

  it('leaves copied false when clipboard write fails', async () => {
    writeText.mockRejectedValueOnce(new Error('Clipboard unavailable'));

    const button = host.querySelector('button.short-link') as HTMLButtonElement;
    const status = button.querySelector('span.sr-only[role="status"]') as HTMLElement;

    button.click();
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledWith('https://blog.irisnk.me/hello-world');
    expect(button.classList.contains('copied')).toBe(false);
    expect(status.textContent?.trim()).toBe('Copy short link');
  });
});
