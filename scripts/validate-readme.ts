import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseReadme } from './parse-readme.js';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function checkAlphabetical(names: string[], label: string, errors: string[]): void {
  for (let index = 1; index < names.length; index += 1) {
    const prev = names[index - 1];
    const curr = names[index];
    if (prev.localeCompare(curr, 'en', { sensitivity: 'base' }) > 0) {
      errors.push(`Non-alphabetical order in ${label}: "${prev}" appears before "${curr}"`);
    }
  }
}

export function validateBilingualReadmes(
  enMarkdown: string,
  esMarkdown: string
): ValidationResult {
  const errors: string[] = [];
  const en = parseReadme(enMarkdown, 'en');
  const es = parseReadme(esMarkdown, 'es');

  if (en.categories.length !== es.categories.length) {
    errors.push(
      `Category count mismatch: EN has ${en.categories.length}, ES has ${es.categories.length}`
    );
  }

  if (en.projects.length !== es.projects.length) {
    errors.push(
      `Project count mismatch: EN has ${en.projects.length}, ES has ${es.projects.length}`
    );
  }

  if (en.creators.length !== es.creators.length) {
    errors.push(
      `Creator count mismatch: EN has ${en.creators.length}, ES has ${es.creators.length}`
    );
  }

  if (en.legacy.length !== es.legacy.length) {
    errors.push(
      `Legacy count mismatch: EN has ${en.legacy.length}, ES has ${es.legacy.length}`
    );
  }

  const categoryCount = Math.min(en.categories.length, es.categories.length);
  for (let index = 0; index < categoryCount; index += 1) {
    const enCat = en.categories[index];
    const esCat = es.categories[index];
    const enItems = en.projects.filter((item) => item.categoryId === enCat.id);
    const esItems = es.projects.filter((item) => item.categoryId === esCat.id);

    if (enItems.length !== esItems.length) {
      errors.push(
        `Project count mismatch in "${enCat.title}": EN has ${enItems.length}, ES has ${esItems.length}`
      );
    }

    checkAlphabetical(
      enItems.map((item) => item.name),
      `EN category "${enCat.title}"`,
      errors
    );
    checkAlphabetical(
      esItems.map((item) => item.name),
      `ES category "${esCat.title}"`,
      errors
    );

    const itemCount = Math.min(enItems.length, esItems.length);
    for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
      const enItem = enItems[itemIndex];
      const esItem = esItems[itemIndex];
      if (enItem.url !== esItem.url) {
        errors.push(
          `Project URL mismatch for "${enItem.name}": EN="${enItem.url}" vs ES="${esItem.url}"`
        );
      }
      if (enItem.authors.length !== esItem.authors.length) {
        errors.push(
          `Author count mismatch for "${enItem.name}": EN=${enItem.authors.length} vs ES=${esItem.authors.length}`
        );
      }
    }
  }

  checkAlphabetical(
    en.creators.map((item) => item.name),
    'EN Content Creators',
    errors
  );
  checkAlphabetical(
    es.creators.map((item) => item.name),
    'ES Creadores de Contenido',
    errors
  );

  const creatorCount = Math.min(en.creators.length, es.creators.length);
  for (let index = 0; index < creatorCount; index += 1) {
    if (en.creators[index].url !== es.creators[index].url) {
      errors.push(
        `Creator URL mismatch for "${en.creators[index].name}": EN="${en.creators[index].url}" vs ES="${es.creators[index].url}"`
      );
    }
  }

  checkAlphabetical(
    en.legacy.map((item) => item.name),
    'EN Legacy & Inactive Projects',
    errors
  );
  checkAlphabetical(
    es.legacy.map((item) => item.name),
    'ES Proyectos Legacy e Inactivos',
    errors
  );

  const legacyCount = Math.min(en.legacy.length, es.legacy.length);
  for (let index = 0; index < legacyCount; index += 1) {
    if (en.legacy[index].url !== es.legacy[index].url) {
      errors.push(
        `Legacy URL mismatch for "${en.legacy[index].name}": EN="${en.legacy[index].url}" vs ES="${es.legacy[index].url}"`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function runCli(): void {
  const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const enMarkdown = readFileSync(resolve(rootDir, 'README.md'), 'utf-8');
  const esMarkdown = readFileSync(resolve(rootDir, 'README.es.md'), 'utf-8');
  const result = validateBilingualReadmes(enMarkdown, esMarkdown);

  if (!result.valid) {
    console.error('README bilingual validation failed:');
    for (const error of result.errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log('README.md and README.es.md passed bilingual parity and ordering checks.');
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  runCli();
}
