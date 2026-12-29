// Writes an index.md next to every prerendered index.html
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import TurndownService from 'turndown';

const OUT_DIR = resolve('dist/webbed-site/browser');
const SITE_URL = 'https://irisnk.me';
const SKIP_DIRS = new Set(['404']);

// Mirrors the agent:* <meta> tags Cloudflare injects into HTML, so the markdown variant advertises search too
const FRONT_MATTER = `---
agent:
  instructions: "Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown."
  endpoint: "${SITE_URL}/.well-known/search?q={query}"
  method: "GET"
  documentation: "https://developers.cloudflare.com/ai-search/how-to/search-for-agents/"
---

`;

const turndown =new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });

function* indexFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* indexFiles(join(dir, entry.name));
    } else if (entry.name === 'index.html') {
      yield join(dir, entry.name);
    }
  }
}

export function toMarkdown(html) {
  const { document } = new JSDOM(html).window;
  const main = document.querySelector('main#main') ?? document.querySelector('main');
  if (!main) return null;
  main.querySelectorAll('script, style, noscript, template, [aria-hidden="true"], article.post a.back').forEach((el) =>
    el.remove(),
  );
  // 88x31s are for humans only
  main.querySelectorAll('img[src*="/88x31/"]').forEach((el) => el.remove());
  main.querySelectorAll('a').forEach((el) => {
    if (!el.textContent.trim() && !el.querySelector('img')) el.remove();
  });
  for (const el of main.querySelectorAll('[href^="/"]'))
    el.setAttribute('href', new URL(el.getAttribute('href'), SITE_URL).href);
  for (const el of main.querySelectorAll('[src^="/"]'))
    el.setAttribute('src', new URL(el.getAttribute('src'), SITE_URL).href);
  const text = turndown
    .turndown(main.innerHTML)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return text ? `${text}\n` : null;
}

export function generateMarkdown() {
  let written = 0;
  for (const file of indexFiles(OUT_DIR)) {
    const markdown = toMarkdown(readFileSync(file, 'utf8'));
    if (!markdown || markdown.length < 20) {
      console.warn(`generate-markdown: no content for ${relative(OUT_DIR, file)}, skipped`);
      continue;
    }
    writeFileSync(file.replace(/index\.html$/, 'index.md'), FRONT_MATTER + markdown);
    written++;
  }
  console.log(`generate-markdown: wrote ${written} files`);
}

if (process.argv[1]?.endsWith('generate-markdown.mjs')) {
  generateMarkdown();
}
