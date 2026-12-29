import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  readonly theme = signal<Theme>('dark');
  private transitionTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const attr = document.documentElement.dataset['theme'];
    if (attr === 'light' || attr === 'dark') {
      this.theme.set(attr);
      return;
    }

    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') {
        this.apply(saved, false);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const prefersLight =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: light)').matches;
    this.theme.set(prefersLight ? 'light' : 'dark');
  }

  toggle(): void {
    const next: Theme = this.theme() === 'light' ? 'dark' : 'light';
    this.apply(next, true);
  }

  private apply(next: Theme, animate: boolean): void {
    this.theme.set(next);
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const root = document.documentElement;
    if (animate) {
      root.classList.add('theme-transitioning');
      if (this.transitionTimer) {
        clearTimeout(this.transitionTimer);
      }
      this.transitionTimer = setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 550);
    }
    root.dataset['theme'] = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Ignore storage errors
    }
  }
}
