import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { BlogPostNavComponent } from './blog-post-nav.component';
import { BLOG_POSTS } from './blog-registry';

@Component({
  selector: 'app-dummy-route',
  template: '',
})
class DummyRouteComponent {}

const testRoutes: Routes = [
  { path: '', component: DummyRouteComponent },
  { path: 'blog', component: DummyRouteComponent },
  ...BLOG_POSTS.map((post) => ({
    path: `blog/${post.slug}`,
    component: DummyRouteComponent,
  })),
  { path: '**', component: DummyRouteComponent },
];

describe('BlogPostNavComponent', () => {
  let router: Router;
  let host: HTMLElement;
  let settle: () => Promise<void>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogPostNavComponent],
      providers: [provideRouter(testRoutes)],
    }).compileComponents();

    router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(BlogPostNavComponent);
    host = fixture.nativeElement as HTMLElement;
    settle = () => fixture.whenStable();
    await settle();
  });

  async function navigateTo(url: string): Promise<void> {
    await router.navigateByUrl(url);
    await settle();
  }

  it('renders nothing on / and /blog', async () => {
    await navigateTo('/');
    expect(host.querySelector('nav.post-nav')).toBeNull();

    await navigateTo('/blog');
    expect(host.querySelector('nav.post-nav')).toBeNull();
  });

  it('renders nothing for an unknown blog slug', async () => {
    await navigateTo('/blog/does-not-exist');
    expect(host.querySelector('nav.post-nav')).toBeNull();
  });

  it('renders Previous on the left, omits Next, and renders back to the pile on the first post', async () => {
    const firstPost = BLOG_POSTS[0];
    const olderPost = BLOG_POSTS[1];

    await navigateTo(`/blog/${firstPost.slug}`);

    const nav = host.querySelector('nav.post-nav');
    expect(nav?.getAttribute('aria-label')).toBe('Blog post navigation');

    const olderSlot = host.querySelector('.post-nav-older');
    expect(olderSlot?.querySelector('.post-nav-label')?.textContent?.trim()).toBe('Prev');
    const olderLink = olderSlot?.querySelector('a');
    expect(olderLink?.textContent?.trim()).toBe(`<- ${olderPost.title}`);
    expect(olderLink?.getAttribute('href')).toBe(`/blog/${olderPost.slug}`);

    const newerSlot = host.querySelector('.post-nav-newer');
    expect(newerSlot?.querySelector('.post-nav-label')).toBeNull();
    expect(newerSlot?.querySelector('a')).toBeNull();

    const backLink = host.querySelector('.post-nav-center a.back');
    expect(backLink?.textContent?.trim()).toBe('home');
    expect(backLink?.getAttribute('href')).toBe('/blog');
  });

  it('renders both Previous and Next with ASCII arrows on a middle post', async () => {
    const newerPost = BLOG_POSTS[0];
    const middlePost = BLOG_POSTS[1];
    const olderPost = BLOG_POSTS[2];

    await navigateTo(`/blog/${middlePost.slug}`);

    const olderSlot = host.querySelector('.post-nav-older');
    expect(olderSlot?.querySelector('.post-nav-label')?.textContent?.trim()).toBe('Prev');
    const olderLink = olderSlot?.querySelector('a');
    expect(olderLink?.textContent?.trim()).toBe(`<- ${olderPost.title}`);
    expect(olderLink?.getAttribute('href')).toBe(`/blog/${olderPost.slug}`);

    const newerSlot = host.querySelector('.post-nav-newer');
    expect(newerSlot?.querySelector('.post-nav-label')?.textContent?.trim()).toBe('Next');
    const newerLink = newerSlot?.querySelector('a');
    expect(newerLink?.textContent?.trim()).toBe(`${newerPost.title} ->`);
    expect(newerLink?.getAttribute('href')).toBe(`/blog/${newerPost.slug}`);

    const backLink = host.querySelector('.post-nav-center a.back');
    expect(backLink?.textContent?.trim()).toBe('home');
    expect(backLink?.getAttribute('href')).toBe('/blog');
  });

  it('renders Next and omits Previous on the last post', async () => {
    const lastIndex = BLOG_POSTS.length - 1;
    const lastPost = BLOG_POSTS[lastIndex];
    const newerPost = BLOG_POSTS[lastIndex - 1];

    await navigateTo(`/blog/${lastPost.slug}`);

    const olderSlot = host.querySelector('.post-nav-older');
    expect(olderSlot?.querySelector('.post-nav-label')).toBeNull();
    expect(olderSlot?.querySelector('a')).toBeNull();

    const newerSlot = host.querySelector('.post-nav-newer');
    expect(newerSlot?.querySelector('.post-nav-label')?.textContent?.trim()).toBe('Next');
    const newerLink = newerSlot?.querySelector('a');
    expect(newerLink?.textContent?.trim()).toBe(`${newerPost.title} ->`);
    expect(newerLink?.getAttribute('href')).toBe(`/blog/${newerPost.slug}`);

    const backLink = host.querySelector('.post-nav-center a.back');
    expect(backLink?.textContent?.trim()).toBe('home');
    expect(backLink?.getAttribute('href')).toBe('/blog');
  });
});
