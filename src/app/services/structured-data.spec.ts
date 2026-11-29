/**
 * @jest-environment node
 */
import type { ValidateFunction } from 'ajv';
import Ajv from 'ajv-draft-04';
import addFormats from 'ajv-formats';
import jsonld from 'jsonld';
import { routes } from '../app.routes';
import { JsonLd } from './structured-data';

// You thought I'd write tests myself? lol - inky

// Stub context: keeps the test offline. @vocab means unknown terms are not caught, so this
// checks structure and @id wiring, not schema.org vocabulary. Use Google's Rich Results Test for that.
const documentLoader = async (url: string) => {
  if (url === 'https://schema.org') {
    return { document: { '@context': { '@vocab': 'https://schema.org/' } }, documentUrl: url };
  }
  throw new Error(`Unexpected remote context: ${url}`);
};

// @types/jsonld (1.5.x) predates the `safe` option, so pass it via a variable to skip the excess-property check.
const safeOptions = { safe: true, documentLoader };

const JSONLD_SCHEMA_URL = 'https://json-ld.org/schemas/jsonld-schema.json';
let validateJsonLd: ValidateFunction;

// Needs network: the draft-04 schema is fetched, not vendored. A failed fetch fails the suite on purpose.
beforeAll(async () => {
  const response = await fetch(JSONLD_SCHEMA_URL);
  if (!response.ok) throw new Error(`Could not fetch ${JSONLD_SCHEMA_URL}: HTTP ${response.status}`);
  const ajv = new Ajv({ strict: false });
  addFormats(ajv); // the schema marks @id as format "uri"; without this Ajv skips the check
  validateJsonLd = ajv.compile(await response.json());
});

const pages = routes
  .filter((route) => route.data?.['jsonLd'])
  .map((route) => ({ path: route.path || '/', jsonLd: route.data!['jsonLd'] as JsonLd }));

// A node that only carries an @id is a reference; one with a type is a definition.
const collectIds = (value: unknown, defined: Set<string>, referenced: Set<string>): void => {
  if (Array.isArray(value)) return value.forEach((item) => collectIds(item, defined, referenced));
  if (typeof value !== 'object' || value === null) return;
  const node = value as Record<string, unknown>;
  const id = node['@id'];
  if (typeof id === 'string') {
    const keys = Object.keys(node).filter((key) => key !== '@id');
    (keys.length > 0 ? defined : referenced).add(id);
  }
  Object.values(node).forEach((child) => collectIds(child, defined, referenced));
};

describe('structured data', () => {
  it('covers the home page, the blog index and every post', () => {
    expect(pages.map((page) => page.path)).toEqual(expect.arrayContaining(['/', 'blog']));
    expect(pages.length).toBeGreaterThan(2);
  });

  describe.each(pages)('$path', ({ jsonLd }) => {
    it('is valid against the JSON-LD JSON schema', () => {
      expect(validateJsonLd(JSON.parse(JSON.stringify(jsonLd)))).toBe(true);
      expect(validateJsonLd.errors).toBeNull();
    });

    it('expands in safe mode', async () => {
      await expect(jsonld.expand(jsonLd, safeOptions)).resolves.not.toHaveLength(0);
    });

    it('defines every node it references, since crawlers read one page at a time', async () => {
      const expanded = await jsonld.expand(jsonLd, { documentLoader });
      const defined = new Set<string>();
      const referenced = new Set<string>();
      collectIds(expanded, defined, referenced);

      const dangling = [...referenced].filter((id) => !defined.has(id));
      expect(dangling).toEqual([]);
    });
  });

  it('presents the home page as both a developer and a musician', async () => {
    const home = pages.find((page) => page.path === '/')!;
    const expanded = await jsonld.expand(home.jsonLd, { documentLoader });
    const types = expanded.flatMap((node) => (node['@type'] as string[] | undefined) ?? []);
    expect(types).toEqual(expect.arrayContaining(['https://schema.org/Person', 'https://schema.org/MusicGroup']));
  });
});
