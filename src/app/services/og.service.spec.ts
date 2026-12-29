import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { BlogPostMeta } from '../pages/blog/blog-registry';
import { ogResolver } from './og.resolver';
import { OgService } from './og.service';

const makePost = (overrides: Partial<BlogPostMeta> = {}): BlogPostMeta => ({
  slug: 'test-post',
  title: 'Test Post',
  date: '2026-05-01',
  description: 'A short summary of the test post.',
  loadComponent: () => Promise.resolve(class {}),
  ...overrides,
});

const clearManagedMetaTags = (): void => {
  document.head.querySelectorAll('meta[name="description"], meta[property^="og:"]').forEach((tag) => tag.remove());
  document.title = '';
};

describe('OgService', () => {
  let service: OgService;
  let meta: Meta;
  let title: Title;

  beforeEach(() => {
    clearManagedMetaTags();
    TestBed.configureTestingModule({});
    service = TestBed.inject(OgService);
    meta = TestBed.inject(Meta);
    title = TestBed.inject(Title);
  });

  afterEach(() => {
    clearManagedMetaTags();
  });

  it('sets the document title and Open Graph meta tags for a post with a custom ogImage', () => {
    const post = makePost({
      slug: 'marrow',
      title: 'marroW - brakence',
      description: 'Four years later, brakence digs into himself.',
      ogImage: 'https://irisnk.me/blog/marrow.webp',
    });

    service.setPostMeta(post);

    expect(title.getTitle()).toBe('marroW - brakence - a post by Iris');
    expect(meta.getTag("name='description'")?.content).toBe('Four years later, brakence digs into himself.');
    expect(meta.getTag("property='og:title'")?.content).toBe('marroW - brakence - a post by Iris');
    expect(meta.getTag("property='og:description'")?.content).toBe('Four years later, brakence digs into himself.');
    expect(meta.getTag("property='og:image'")?.content).toBe('https://irisnk.me/blog/marrow.webp');
    expect(meta.getTag("property='og:url'")?.content).toBe('https://irisnk.me/blog/marrow/');
    expect(meta.getTag("property='og:type'")?.content).toBe('article');
    expect(meta.getTag("property='og:site_name'")?.content).toBe('Iris Nkrichronos');
  });

  it('falls back to the default profile picture when ogImage is omitted', () => {
    const post = makePost({ ogImage: undefined });

    service.setPostMeta(post);

    expect(meta.getTag("property='og:image'")?.content).toBe('https://irisnk.me/index/pfp.png');
  });

  it('removes default profile picture og:image dimension and alt tags', () => {
    meta.addTags([
      { property: 'og:image:alt', content: 'Profile picture' },
      { property: 'og:image:width', content: '2048' },
      { property: 'og:image:height', content: '2048' },
    ]);

    service.setPostMeta(makePost());

    expect(meta.getTag("property='og:image:alt'")).toBeNull();
    expect(meta.getTag("property='og:image:width'")).toBeNull();
    expect(meta.getTag("property='og:image:height'")).toBeNull();
  });

  it('updates existing meta tags in place when called for another post', () => {
    service.setPostMeta(makePost({ slug: 'first', title: 'First', description: 'First desc' }));
    service.setPostMeta(makePost({ slug: 'second', title: 'Second', description: 'Second desc' }));

    expect(title.getTitle()).toBe('Second - a post by Iris');
    expect(meta.getTag("name='description'")?.content).toBe('Second desc');
    expect(meta.getTag("property='og:url'")?.content).toBe('https://irisnk.me/blog/second/');
    expect(document.head.querySelectorAll('meta[property="og:url"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
  });
});

describe('ogResolver', () => {
  afterEach(() => {
    clearManagedMetaTags();
  });

  it('invokes OgService.setPostMeta on the server platform', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const ogService = TestBed.inject(OgService);
    const setPostMetaSpy = jest.spyOn(ogService, 'setPostMeta');
    const post = makePost({ slug: 'ssr-post', title: 'SSR Post' });

    const resolver = ogResolver(post);
    TestBed.runInInjectionContext(() => resolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

    expect(setPostMetaSpy).toHaveBeenCalledTimes(1);
    expect(setPostMetaSpy).toHaveBeenCalledWith(post);
    expect(TestBed.inject(Meta).getTag("property='og:url'")?.content).toBe('https://irisnk.me/blog/ssr-post/');
  });

  it('does not invoke OgService.setPostMeta on the browser platform', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
    });
    const ogService = TestBed.inject(OgService);
    const setPostMetaSpy = jest.spyOn(ogService, 'setPostMeta');
    const post = makePost({ slug: 'client-post', title: 'Client Post' });

    const resolver = ogResolver(post);
    TestBed.runInInjectionContext(() => resolver({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

    expect(setPostMetaSpy).not.toHaveBeenCalled();
    expect(TestBed.inject(Meta).getTag("property='og:url'")).toBeNull();
  });
});
