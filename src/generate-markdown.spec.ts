jest.mock('jsdom', () => ({
  JSDOM: class {
    window: { document: Document };
    constructor(html: string) {
      const doc = document.implementation.createHTMLDocument('');
      doc.documentElement.innerHTML = html;
      this.window = { document: doc };
    }
  },
}));

import { toMarkdown } from './generate-markdown.mjs';

describe('generate-markdown', () => {
  it('returns null when there is no <main> element or main content is empty', () => {
    expect(toMarkdown('<html><body><p>Outside main</p></body></html>')).toBeNull();
    expect(toMarkdown('<html><body><main id="main"><script>1</script></main></body></html>')).toBeNull();
  });

  it('strips scripts, aria-hidden nodes, 88x31 badges, empty anchors, and duplicate in-article back links', () => {
    const html = `
      <html><body><main id="main">
        <article class="post">
          <h1>Post Title</h1>
          <script>alert(1)</script>
          <span aria-hidden="true">Hidden</span>
          <a href="https://example.com"><img src="/88x31/linux.png" alt="Linux" /></a>
          <a class="back" href="/blog">&lt;- back to the pile</a>
        </article>
        <nav class="post-nav"><a class="back" href="/blog">&lt;- back to the pile</a></nav>
      </main></body></html>
    `;

    const md = toMarkdown(html)!;
    expect(md).toContain('# Post Title');
    expect(md).not.toContain('alert(1)');
    expect(md).not.toContain('Hidden');
    expect(md).not.toContain('88x31');
    expect(md.match(/back to the pile/g)).toHaveLength(1);
  });

  it('rewrites site-relative href and src attributes to https://irisnk.me absolute URLs', () => {
    const html = `
      <main id="main">
        <p><a href="/keys">Keys</a></p>
        <img src="/blog/cover.webp" alt="Cover" />
      </main>
    `;

    const md = toMarkdown(html)!;
    expect(md).toContain('[Keys](https://irisnk.me/keys)');
    expect(md).toContain('![Cover](https://irisnk.me/blog/cover.webp)');
  });
});
