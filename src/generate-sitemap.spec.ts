import {
  buildSitemapXml,
  collectRoutes,
  escapeXml,
  joinPaths,
  normalizeRoute,
  toAbsoluteUrl,
} from './generate-sitemap.mjs';

describe('generate-sitemap', () => {
  describe('escapeXml', () => {
    it('escapes all five XML special characters', () => {
      expect(escapeXml(`a & b < c > "d" 'e'`)).toBe('a &amp; b &lt; c &gt; &quot;d&quot; &apos;e&apos;');
    });
  });

  describe('normalizeRoute', () => {
    it('adds a leading slash, strips trailing slashes, and rejects empty or hash-only routes', () => {
      expect(normalizeRoute('blog/')).toBe('/blog');
      expect(normalizeRoute('/blog/marrow///')).toBe('/blog/marrow');
      expect(normalizeRoute('/')).toBe('/');
      expect(normalizeRoute('   ')).toBeNull();
      expect(normalizeRoute('#section')).toBeNull();
    });
  });

  describe('toAbsoluteUrl', () => {
    it('normalizes trailing slashes on baseUrl and appends a trailing slash to routes', () => {
      expect(toAbsoluteUrl('https://irisnk.me/', '/')).toBe('https://irisnk.me/');
      expect(toAbsoluteUrl('https://irisnk.me/', '/blog')).toBe('https://irisnk.me/blog/');
    });
  });

  describe('joinPaths', () => {
    it('joins parent and child segments cleanly', () => {
      expect(joinPaths('', '')).toBe('/');
      expect(joinPaths('', 'blog')).toBe('/blog');
      expect(joinPaths('/blog/', '/marrow/')).toBe('/blog/marrow');
    });
  });

  describe('collectRoutes', () => {
    it('skips wildcards, noindex, unlisted, and redirect routes while traversing nested children', () => {
      const routes = [
        { path: '' },
        { path: 'music' },
        { path: 'privacy', data: { noindex: true } },
        { path: 'about', data: { unlisted: true } },
        { path: 'old', redirectTo: '/music' },
        { path: 'section', children: [{ path: 'child' }, { path: 'hidden', data: { noindex: true } }] },
        { path: '**' },
      ];

      expect(collectRoutes(routes)).toEqual(['/', '/music', '/section', '/section/child']);
    });
  });

  describe('buildSitemapXml', () => {
    it('deduplicates routes and attaches lastmod to blog posts and the newest date to /blog', () => {
      const routes = [{ path: '' }, { path: 'blog' }, { path: 'blog' }, { path: 'blog/a' }, { path: 'blog/b' }];
      const posts = [
        { slug: 'a', date: '2026-03-01' },
        { slug: 'b', date: '2026-10-26' },
      ];

      const { xml, routeCount } = buildSitemapXml(routes, posts, 'https://irisnk.me');
      expect(routeCount).toBe(4);
      expect(xml).toContain('<loc>https://irisnk.me/blog/</loc>\n    <lastmod>2026-10-26</lastmod>');
      expect(xml).toContain('<loc>https://irisnk.me/blog/a/</loc>\n    <lastmod>2026-03-01</lastmod>');
      expect(xml).toContain('<loc>https://irisnk.me/blog/b/</loc>\n    <lastmod>2026-10-26</lastmod>');
    });
  });
});
