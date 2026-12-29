jest.mock('feed', () => ({ Feed: jest.fn() }));
jest.mock('sanitize-html', () => jest.fn((html: string) => html));

import sanitizeHtml from 'sanitize-html';
import { normalizeRelativeUrl, sanitizeFeedHtml, toJsonFeed11 } from './generate-feed.mjs';

describe('generate-feed', () => {
  describe('normalizeRelativeUrl', () => {
    it('prefixes site-relative paths with https://irisnk.me', () => {
      expect(normalizeRelativeUrl('/blog/marrow')).toBe('https://irisnk.me/blog/marrow');
    });

    it('leaves already-absolute URLs untouched', () => {
      expect(normalizeRelativeUrl('https://example.com/a')).toBe('https://example.com/a');
    });
  });

  describe('sanitizeFeedHtml', () => {
    const postUrl = 'https://irisnk.me/blog/sample';

    it('strips the post header block because the feed item already carries title and date', () => {
      const html = '<article><header class="post-header"><h1>Title</h1></header><p>Body</p></article>';
      const result = sanitizeFeedHtml(html, postUrl);
      expect(result).not.toContain('Title');
      expect(result).toContain('<p>Body</p>');
    });

    it('rewrites Angular routerLink, fragment links, ngSrc, srcset, and relative href/src to absolute URLs', () => {
      const html = [
        '<a routerLink="/contact">Contact</a>',
        '<a [routerLink]="[]" fragment="verdict">Jump</a>',
        '<source srcset="/blog/img.webp" type="image/webp" />',
        '<img ngSrc="/blog/img.png" alt="Cover" width="640" height="360" />',
        '<a href="/keys">Keys</a>',
      ].join('');

      const result = sanitizeFeedHtml(html, postUrl);
      expect(result).toContain('href="https://irisnk.me/contact"');
      expect(result).toContain(`href="${postUrl}#verdict"`);
      expect(result).toContain('srcset="https://irisnk.me/blog/img.webp"');
      expect(result).toContain('src="https://irisnk.me/blog/img.png"');
      expect(result).toContain('href="https://irisnk.me/keys"');
    });

    it('passes a strict allowlist without script tags or unsafe schemes to sanitize-html', () => {
      const mockSanitize = sanitizeHtml as unknown as jest.Mock;
      mockSanitize.mockClear();

      sanitizeFeedHtml('<p>Safe</p>', postUrl);

      expect(mockSanitize).toHaveBeenCalledTimes(1);
      const options = mockSanitize.mock.calls[0][1];
      expect(options.allowedTags).not.toContain('script');
      expect(options.allowedSchemes).toEqual(['http', 'https', 'mailto']);
      expect(options.allowProtocolRelative).toBe(false);
    });
  });

  describe('toJsonFeed11', () => {
    it('upgrades version to 1.1 and renames author to authors on feed and items', () => {
      const feed10 = JSON.stringify({
        version: 'https://jsonfeed.org/version/1',
        title: 'irisnk.me',
        author: { name: 'Iris' },
        items: [
          { id: '1', title: 'With author', author: { name: 'Iris' } },
          { id: '2', title: 'Without author' },
        ],
      });

      const upgraded = JSON.parse(toJsonFeed11(feed10));
      expect(upgraded.version).toBe('https://jsonfeed.org/version/1.1');
      expect(upgraded.author).toBeUndefined();
      expect(upgraded.authors).toEqual([{ name: 'Iris' }]);
      expect(upgraded.items[0].author).toBeUndefined();
      expect(upgraded.items[0].authors).toEqual([{ name: 'Iris' }]);
      expect(upgraded.items[1].authors).toBeUndefined();
    });
  });
});
