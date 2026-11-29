import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateBilingualReadmes } from '../scripts/validate-readme.js';

const rootDir = resolve(import.meta.dirname, '..');
const enMarkdown = readFileSync(resolve(rootDir, 'README.md'), 'utf-8');
const esMarkdown = readFileSync(resolve(rootDir, 'README.es.md'), 'utf-8');

describe('validateBilingualReadmes', () => {
  it('passes validation for the repository README.md and README.es.md', () => {
    const result = validateBilingualReadmes(enMarkdown, esMarkdown);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('fails when Spanish README is missing a project', () => {
    const brokenEs = esMarkdown.replace(
      /### \[Nodepp\][\s\S]*?(?=## P2P y Finanzas)/,
      ''
    );
    const result = validateBilingualReadmes(enMarkdown, brokenEs);
    expect(result.valid).toBe(false);
    expect(result.errors.some((error) => error.includes('count mismatch'))).toBe(true);
  });

  it('fails when projects inside a category are not alphabetically ordered', () => {
    const outOfOrderEn = enMarkdown.replace(
      '### [MicroCoreOS](https://github.com/theanibalos/MicroCoreOS)',
      '### [ZetaCoreOS](https://github.com/theanibalos/MicroCoreOS)'
    );
    const outOfOrderEs = esMarkdown.replace(
      '### [MicroCoreOS](https://github.com/theanibalos/MicroCoreOS)',
      '### [ZetaCoreOS](https://github.com/theanibalos/MicroCoreOS)'
    );
    const result = validateBilingualReadmes(outOfOrderEn, outOfOrderEs);
    expect(result.valid).toBe(false);
    expect(result.errors.some((error) => error.includes('alphabetical'))).toBe(true);
  });

  it('fails when a URL differs between English and Spanish entries', () => {
    const mismatchedEs = esMarkdown.replace(
      'https://github.com/MostroP2P/mostro',
      'https://github.com/MostroP2P/mostro-different'
    );
    const result = validateBilingualReadmes(enMarkdown, mismatchedEs);
    expect(result.valid).toBe(false);
    expect(result.errors.some((error) => error.includes('URL mismatch'))).toBe(true);
  });
});
