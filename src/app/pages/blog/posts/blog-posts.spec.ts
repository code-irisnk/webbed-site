import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BLOG_POSTS } from '../blog-registry';

describe('Blog posts', () => {
  describe.each(BLOG_POSTS)('$slug', (post) => {
    it('renders without error and includes required h-entry markup', async () => {
      const PostComponent = await post.loadComponent();

      await TestBed.configureTestingModule({
        imports: [PostComponent],
        providers: [provideRouter([])],
      }).compileComponents();

      const fixture = TestBed.createComponent(PostComponent);
      await fixture.whenStable();

      expect(fixture.componentInstance).toBeTruthy();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(el.querySelector('article.post.h-entry')).not.toBeNull();
      expect(el.querySelector('h1.p-name')).not.toBeNull();
      expect(el.querySelector('p.p-summary')).not.toBeNull();
      expect(el.querySelector('.e-content')).not.toBeNull();

      const permalink = el.querySelector('a.u-url.u-uid');
      expect(permalink).not.toBeNull();
      expect(permalink?.getAttribute('href')).toBe(`https://irisnk.me/blog/${post.slug}/`);

      const author = el.querySelector('a.p-author.h-card');
      expect(author).not.toBeNull();
      expect(author?.getAttribute('rel')).toBe('author');
      expect(author?.getAttribute('href')).toBe('https://irisnk.me/');

      const time = el.querySelector('time.dt-published');
      expect(time).not.toBeNull();
      expect(time?.getAttribute('datetime')).toBe(post.date);

      expect(el.querySelector('app-short-link')).not.toBeNull();

      el.querySelectorAll('img').forEach((img) => {
        expect(img.getAttribute('src')?.trim()).toBeTruthy();
        expect(img.getAttribute('alt')?.trim()).toBeTruthy();
      });
    });
  });
});
