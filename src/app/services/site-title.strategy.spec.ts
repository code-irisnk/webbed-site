import { provideLocationMocks } from '@angular/common/testing';
import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { Router, Routes, TitleStrategy, provideRouter } from '@angular/router';
import { SiteTitleStrategy } from './site-title.strategy';
import { JsonLd } from './structured-data';

@Component({ template: '' })
class DummyComponent {}

const SAMPLE_JSON_LD: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Sample',
};

const SECOND_JSON_LD: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: 'Blog',
};

const testRoutes: Routes = [
  { path: '', title: 'Home', data: { jsonLd: SAMPLE_JSON_LD }, component: DummyComponent },
  { path: 'untitled', component: DummyComponent },
  {
    path: 'blog',
    title: 'Blog',
    data: { description: 'Blog posts and reviews.', jsonLd: SECOND_JSON_LD },
    component: DummyComponent,
  },
  { path: 'blog/:slug', title: 'Blog Post', component: DummyComponent },
  { path: 'private', title: 'Private', data: { noindex: true }, component: DummyComponent },
  {
    path: 'nested',
    data: { jsonLd: SAMPLE_JSON_LD },
    children: [
      {
        path: 'hidden',
        title: 'Hidden Child',
        data: { noindex: true, jsonLd: SECOND_JSON_LD },
        component: DummyComponent,
      },
    ],
  },
];

const clearHeadArtifacts = (): void => {
  document.getElementById('page-jsonld')?.remove();
  document.head.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
  document.head
    .querySelectorAll(
      'meta[name="robots"], meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[property="og:url"]',
    )
    .forEach((el) => el.remove());
  document.title = '';
};

describe('SiteTitleStrategy', () => {
  const setup = (platformId: 'browser' | 'server') => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(testRoutes),
        provideLocationMocks(),
        { provide: PLATFORM_ID, useValue: platformId },
        { provide: TitleStrategy, useExisting: SiteTitleStrategy },
      ],
    });
    return {
      router: TestBed.inject(Router),
      title: TestBed.inject(Title),
      meta: TestBed.inject(Meta),
    };
  };

  beforeEach(() => {
    clearHeadArtifacts();
  });

  afterEach(() => {
    clearHeadArtifacts();
  });

  describe('browser platform', () => {
    it('sets the document title from the matched route title', async () => {
      const { router, title } = setup('browser');

      await router.navigateByUrl('/blog');

      expect(title.getTitle()).toBe('Blog');
    });

    it('falls back to the default site title when a route has no title', async () => {
      const { router, title } = setup('browser');

      await router.navigateByUrl('/untitled');

      expect(title.getTitle()).toBe('Iris Nkrichronos');
    });

    it('does not write crawler-only meta tags, canonical link, or JSON-LD in the browser', async () => {
      const { router, meta } = setup('browser');

      await router.navigateByUrl('/');

      expect(meta.getTag("property='og:title'")).toBeNull();
      expect(meta.getTag("property='og:url'")).toBeNull();
      expect(meta.getTag("name='robots'")).toBeNull();
      expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
      expect(document.getElementById('page-jsonld')).toBeNull();
    });
  });

  describe('server platform', () => {
    it('sets title, og:title, robots, og:url, canonical link, and JSON-LD for an indexable route', async () => {
      const { router, title, meta } = setup('server');

      await router.navigateByUrl('/');

      expect(title.getTitle()).toBe('Home');
      expect(meta.getTag("property='og:title'")?.content).toBe('Home');
      expect(meta.getTag("name='robots'")?.content).toBe('index, follow');
      expect(meta.getTag("property='og:url'")?.content).toBe('https://irisnk.me/');

      const script = document.getElementById('page-jsonld');
      expect(script?.getAttribute('type')).toBe('application/ld+json');
      expect(JSON.parse(script?.textContent ?? '{}')).toEqual(SAMPLE_JSON_LD);

      await router.navigateByUrl('/blog');
      expect(meta.getTag("name='description'")?.content).toBe('Blog posts and reviews.');
      expect(meta.getTag("property='og:description'")?.content).toBe('Blog posts and reviews.');
    });

    it('falls back to the default title for both document title and og:title when route title is missing', async () => {
      const { router, title, meta } = setup('server');

      await router.navigateByUrl('/untitled');

      expect(title.getTitle()).toBe('Iris Nkrichronos');
      expect(meta.getTag("property='og:title'")?.content).toBe('Iris Nkrichronos');
    });

    it('strips query parameters, fragments, and trailing slashes when building canonical and og:url', async () => {
      const { router, meta } = setup('server');
      const strategy = TestBed.inject(SiteTitleStrategy);

      await router.navigateByUrl('/blog/marrow?ref=rss#top');

      expect(meta.getTag("property='og:url'")?.content).toBe('https://irisnk.me/blog/marrow/');
      const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      expect(canonical?.getAttribute('href')).toBe('https://irisnk.me/blog/marrow/');

      const snapshot = router.routerState.snapshot;
      strategy.updateTitle({ root: snapshot.root, url: '/blog/marrow///?ref=rss#top' } as typeof snapshot);
      expect(meta.getTag("property='og:url'")?.content).toBe('https://irisnk.me/blog/marrow/');
      expect(canonical?.getAttribute('href')).toBe('https://irisnk.me/blog/marrow/');
    });

    it('reuses existing JSON-LD script and canonical link across indexable navigations, then removes JSON-LD when absent', async () => {
      const { router } = setup('server');

      await router.navigateByUrl('/');
      await router.navigateByUrl('/blog');

      expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
      expect(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href')).toBe(
        'https://irisnk.me/blog/',
      );
      expect(document.head.querySelectorAll('#page-jsonld')).toHaveLength(1);
      expect(JSON.parse(document.getElementById('page-jsonld')?.textContent ?? '{}')).toEqual(SECOND_JSON_LD);

      await router.navigateByUrl('/untitled');
      expect(document.getElementById('page-jsonld')).toBeNull();
    });

    it('sets robots to noindex, follow and removes canonical link for noindex routes', async () => {
      const { router, meta } = setup('server');

      await router.navigateByUrl('/');
      expect(document.head.querySelector('link[rel="canonical"]')).not.toBeNull();

      await router.navigateByUrl('/private');

      expect(meta.getTag("property='og:title'")?.content).toBe('Private');
      expect(meta.getTag("name='robots'")?.content).toBe('noindex, follow');
      expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
      expect(document.getElementById('page-jsonld')).toBeNull();
    });

    it('reads route data from the deepest child route', async () => {
      const { router, meta } = setup('server');

      await router.navigateByUrl('/nested/hidden');

      expect(meta.getTag("property='og:title'")?.content).toBe('Hidden Child');
      expect(meta.getTag("name='robots'")?.content).toBe('noindex, follow');
      expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
      expect(JSON.parse(document.getElementById('page-jsonld')?.textContent ?? '{}')).toEqual(SECOND_JSON_LD);
    });
  });
});
