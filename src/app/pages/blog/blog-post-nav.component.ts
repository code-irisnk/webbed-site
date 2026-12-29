import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { BLOG_POSTS, BlogPostMeta } from './blog-registry';

@Component({
  selector: 'app-blog-post-nav',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (isPost()) {
      <nav class="post-nav" aria-label="Blog post navigation">
        <div class="post-nav-row">
          <div class="post-nav-slot post-nav-older">
            @if (older(); as o) {
              <span class="post-nav-label">Prev</span>
              <a [routerLink]="['/blog', o.slug]">&lt;- {{ o.title }}</a>
            }
          </div>
          <div class="post-nav-center">
            <a class="back" routerLink="/blog">home</a>
          </div>
          <div class="post-nav-slot post-nav-newer">
            @if (newer(); as n) {
              <span class="post-nav-label">Next</span>
              <a [routerLink]="['/blog', n.slug]">{{ n.title }} -&gt;</a>
            }
          </div>
        </div>
      </nav>
    }
  `,
  styles: `
    .post-nav {
      max-width: 40rem;
      margin: 1.5rem auto 2rem;
      padding: 1rem 1rem 0;
      border-top: 1px dashed var(--ctp-surface1);
      font-family: 'Google Sans Code', monospace;
      font-size: 0.9rem;
    }

    .post-nav-row {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: end;
      gap: 1.25rem;
    }

    .post-nav-slot {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .post-nav-center {
      text-align: center;
    }

    .post-nav-newer {
      text-align: right;
      align-items: flex-end;
    }

    .post-nav-label {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--ctp-subtext0);
    }

    .post-nav a {
      text-decoration: none;

      &:hover {
        text-decoration: underline dashed;
      }

      &:active {
        text-decoration: underline solid;
      }
    }

    @media (max-width: 33rem) {
      .post-nav-row {
        grid-template-columns: 1fr;
        gap: 0.85rem;
      }

      .post-nav-center {
        text-align: left;
      }

      .post-nav-newer {
        text-align: left;
        align-items: flex-start;
      }
    }
  `,
})
export class BlogPostNavComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly isPost = signal(false);
  readonly older = signal<BlogPostMeta | null>(null);
  readonly newer = signal<BlogPostMeta | null>(null);

  constructor() {
    this.updateForUrl(this.router.url);
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => this.updateForUrl(event.urlAfterRedirects));
  }

  private updateForUrl(url: string): void {
    const cleanPath = url.split(/[?#]/)[0].replace(/\/+$/, '');
    const match = /^\/blog\/([^/]+)$/.exec(cleanPath);
    if (!match) {
      this.isPost.set(false);
      this.older.set(null);
      this.newer.set(null);
      return;
    }

    const index = BLOG_POSTS.findIndex((post) => post.slug === match[1]);
    if (index === -1) {
      this.isPost.set(false);
      this.older.set(null);
      this.newer.set(null);
      return;
    }

    this.isPost.set(true);
    this.newer.set(index > 0 ? BLOG_POSTS[index - 1] : null);
    this.older.set(index < BLOG_POSTS.length - 1 ? BLOG_POSTS[index + 1] : null);
  }
}
