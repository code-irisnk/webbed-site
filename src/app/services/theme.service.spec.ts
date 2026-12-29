import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  const mockMatchMedia = (matches: boolean): void => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: jest.fn().mockReturnValue({ matches }),
    });
  };

  const createService = (platformId: 'browser' | 'server' = 'browser'): ThemeService => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: platformId }],
    });
    return TestBed.inject(ThemeService);
  };

  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
    document.documentElement.classList.remove('theme-transitioning');
    mockMatchMedia(false);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
    document.documentElement.classList.remove('theme-transitioning');
    if (originalMatchMedia) {
      Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    } else {
      delete (window as Partial<Window>).matchMedia;
    }
  });

  describe('browser initialization', () => {
    it('initializes from document.documentElement data-theme attribute when valid', () => {
      document.documentElement.dataset['theme'] = 'light';
      localStorage.setItem('theme', 'dark');

      const service = createService();

      expect(service.theme()).toBe('light');
      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('initializes to dark from data-theme attribute even when prefers-color-scheme is light', () => {
      document.documentElement.dataset['theme'] = 'dark';
      mockMatchMedia(true);

      const service = createService();

      expect(service.theme()).toBe('dark');
    });

    it('ignores invalid data-theme values and falls back to localStorage', () => {
      document.documentElement.dataset['theme'] = 'sepia';
      localStorage.setItem('theme', 'light');

      const service = createService();

      expect(service.theme()).toBe('light');
      expect(document.documentElement.dataset['theme']).toBe('light');
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(false);
    });

    it('initializes from localStorage and applies data-theme without transition animation', () => {
      localStorage.setItem('theme', 'light');

      const service = createService();

      expect(service.theme()).toBe('light');
      expect(document.documentElement.dataset['theme']).toBe('light');
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(false);
    });

    it('ignores invalid localStorage values and falls back to matchMedia', () => {
      localStorage.setItem('theme', 'invalid');
      mockMatchMedia(true);

      const service = createService();

      expect(service.theme()).toBe('light');
    });

    it('falls back to matchMedia when localStorage.getItem throws', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage unavailable');
      });
      mockMatchMedia(true);

      const service = createService();

      expect(service.theme()).toBe('light');
    });

    it('initializes to light when prefers-color-scheme: light matches', () => {
      mockMatchMedia(true);

      const service = createService();

      expect(service.theme()).toBe('light');
      expect(window.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: light)');
    });

    it('defaults to dark when no preference is stored and prefers-color-scheme: light does not match', () => {
      mockMatchMedia(false);

      const service = createService();

      expect(service.theme()).toBe('dark');
    });

    it('defaults to dark when window.matchMedia is not a function', () => {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: undefined,
      });

      const service = createService();

      expect(service.theme()).toBe('dark');
    });
  });

  describe('toggle', () => {
    it('flips between dark and light, persists to localStorage, and updates data-theme', () => {
      const service = createService();
      expect(service.theme()).toBe('dark');

      service.toggle();
      expect(service.theme()).toBe('light');
      expect(document.documentElement.dataset['theme']).toBe('light');
      expect(localStorage.getItem('theme')).toBe('light');

      service.toggle();
      expect(service.theme()).toBe('dark');
      expect(document.documentElement.dataset['theme']).toBe('dark');
      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('adds theme-transitioning class and removes it after 550ms', () => {
      jest.useFakeTimers();
      const service = createService();

      service.toggle();
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(true);

      jest.advanceTimersByTime(549);
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(true);

      jest.advanceTimersByTime(1);
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(false);
    });

    it('resets the transition timer when toggled again within 550ms', () => {
      jest.useFakeTimers();
      const service = createService();

      service.toggle();
      jest.advanceTimersByTime(300);
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(true);

      service.toggle();
      jest.advanceTimersByTime(300);
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(true);

      jest.advanceTimersByTime(250);
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(false);
    });

    it('still updates signal and DOM if localStorage.setItem throws', () => {
      jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Quota exceeded');
      });
      const service = createService();

      expect(() => service.toggle()).not.toThrow();
      expect(service.theme()).toBe('light');
      expect(document.documentElement.dataset['theme']).toBe('light');
    });
  });

  describe('SSR safety', () => {
    it('defaults to dark on the server without reading DOM, localStorage, or matchMedia', () => {
      document.documentElement.dataset['theme'] = 'light';
      localStorage.setItem('theme', 'light');
      mockMatchMedia(true);

      const service = createService('server');

      expect(service.theme()).toBe('dark');
      expect(window.matchMedia).not.toHaveBeenCalled();
    });

    it('updates only the signal when toggle is called on the server', () => {
      const service = createService('server');

      service.toggle();

      expect(service.theme()).toBe('light');
      expect(document.documentElement.dataset['theme']).toBeUndefined();
      expect(document.documentElement.classList.contains('theme-transitioning')).toBe(false);
      expect(localStorage.getItem('theme')).toBeNull();
    });
  });
});
