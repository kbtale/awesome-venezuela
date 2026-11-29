import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCatalog, parseReadme } from '../scripts/parse-readme.js';

const rootDir = resolve(import.meta.dirname, '..');
const enMarkdown = readFileSync(resolve(rootDir, 'README.md'), 'utf-8');
const esMarkdown = readFileSync(resolve(rootDir, 'README.es.md'), 'utf-8');

describe('parseReadme', () => {
  it('extracts all 7 categories, 16 projects, 4 creators, and 4 legacy rows from English README', () => {
    const parsed = parseReadme(enMarkdown, 'en');

    expect(parsed.categories).toHaveLength(7);
    expect(parsed.projects).toHaveLength(16);
    expect(parsed.creators).toHaveLength(4);
    expect(parsed.legacy).toHaveLength(4);
  });

  it('extracts all 7 categories, 16 projects, 4 creators, and 4 legacy rows from Spanish README', () => {
    const parsed = parseReadme(esMarkdown, 'es');

    expect(parsed.categories).toHaveLength(7);
    expect(parsed.projects).toHaveLength(16);
    expect(parsed.creators).toHaveLength(4);
    expect(parsed.legacy).toHaveLength(4);
  });

  it('parses multi-author project usaprais and inline website', () => {
    const parsed = parseReadme(enMarkdown, 'en');
    const usaprais = parsed.projects.find((item) => item.name === 'usaprais');

    expect(usaprais).toBeDefined();
    expect(usaprais?.authors).toHaveLength(5);
    expect(usaprais?.authors.map((author) => author.name)).toEqual([
      'Pleo2',
      'enriqueuz',
      'roybertparada',
      'diegogallovich',
      'colarussozz'
    ]);
    expect(usaprais?.website).toBe('https://usaprais.com');
  });

  it('parses dual GitHub and website metadata for Venezuela Juega', () => {
    const parsed = parseReadme(enMarkdown, 'en');
    const vzlaJuega = parsed.projects.find((item) => item.name === 'Venezuela Juega');

    expect(vzlaJuega).toBeDefined();
    expect(vzlaJuega?.url).toBe('https://github.com/aesthezel/venezuela-juega');
    expect(vzlaJuega?.website).toBe('https://venezuelajuega.com');
    expect(vzlaJuega?.authors).toHaveLength(1);
    expect(vzlaJuega?.authors[0]?.name).toBe('aesthezel');
    expect(vzlaJuega?.authors[0]?.url).toBe('https://github.com/aesthezel');
  });

  it('builds a unified bilingual catalog with matching slugs and counts', () => {
    const catalog = buildCatalog(enMarkdown, esMarkdown);

    expect(catalog.categories).toHaveLength(7);
    expect(catalog.projects).toHaveLength(16);
    expect(catalog.creators).toHaveLength(4);
    expect(catalog.legacy).toHaveLength(4);

    const microCore = catalog.projects.find((item) => item.name === 'MicroCoreOS');
    expect(microCore?.description.en).toContain('microkernel');
    expect(microCore?.description.es).toContain('microkernel');
  });
});
