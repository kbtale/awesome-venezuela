import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Locale = 'en' | 'es';

export interface LocalizedText {
  en: string;
  es: string;
}

export interface AuthorLink {
  name: string;
  url: string;
}

export interface GithubEnrichment {
  stars?: number;
  language?: string | null;
  license?: string | null;
  updatedAt?: string;
}

export interface ParsedCategory {
  id: string;
  title: string;
}

export interface ParsedProject {
  slug: string;
  name: string;
  url: string;
  website?: string;
  categoryId: string;
  categoryTitle: string;
  authors: AuthorLink[];
  description: string;
}

export interface ParsedCreator {
  slug: string;
  name: string;
  url: string;
  description: string;
}

export interface ParsedLegacy {
  slug: string;
  name: string;
  url: string;
  authors: AuthorLink[];
  description: string;
  lastActivity: string;
}

export interface ParsedReadme {
  locale: Locale;
  categories: ParsedCategory[];
  projects: ParsedProject[];
  creators: ParsedCreator[];
  legacy: ParsedLegacy[];
}

export interface CatalogCategory {
  id: string;
  title: LocalizedText;
  projectSlugs: string[];
}

export interface CatalogProject {
  slug: string;
  name: string;
  url: string;
  website?: string;
  categoryId: string;
  authors: AuthorLink[];
  description: LocalizedText;
  github?: GithubEnrichment;
}

export interface CatalogCreator {
  slug: string;
  name: string;
  url: string;
  description: LocalizedText;
}

export interface CatalogLegacy {
  slug: string;
  name: string;
  url: string;
  authors: AuthorLink[];
  description: LocalizedText;
  lastActivity: LocalizedText;
}

export interface Catalog {
  generatedAt: string;
  categories: CatalogCategory[];
  projects: CatalogProject[];
  creators: CatalogCreator[];
  legacy: CatalogLegacy[];
}

const SKIP_SECTIONS = new Set([
  'contents',
  'contenido',
  'contributing',
  'contribuir'
]);

const CREATOR_SECTIONS = new Set([
  'content creators',
  'creadores de contenido'
]);

const LEGACY_SECTIONS = new Set([
  'legacy & inactive projects',
  'proyectos legacy e inactivos'
]);

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https:\/\/github\.com\/[^/]+\/$/.test(trimmed)) {
    return trimmed.slice(0, -1);
  }
  return trimmed;
}

function extractMarkdownLinks(text: string): AuthorLink[] {
  const links: AuthorLink[] = [];
  const regex = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    links.push({
      name: match[1].trim(),
      url: normalizeUrl(match[2])
    });
  }
  return links;
}

function stripInlineLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1').trim();
}

function extractInlineWebsite(text: string): string | undefined {
  const links = extractMarkdownLinks(text);
  const nonGithub = links.find((link) => !link.url.includes('github.com'));
  return nonGithub?.url;
}

function parseProjectEntries(
  sectionBody: string,
  categoryId: string,
  categoryTitle: string
): ParsedProject[] {
  const projects: ParsedProject[] = [];
  const blocks = sectionBody.split(/^### /m).slice(1);

  for (const block of blocks) {
    const lines = block
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) continue;

    const headingMatch = lines[0].match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
    if (!headingMatch) continue;

    const name = headingMatch[1].trim();
    const url = normalizeUrl(headingMatch[2]);
    let website: string | undefined;
    let authors: AuthorLink[] = [];
    const descriptionLines: string[] = [];

    for (let index = 1; index < lines.length; index += 1) {
      const line = lines[index];
      if (/^\*\*(Creator|Creador|Website|Web):\*\*/i.test(line)) {
        const segments = line.split('|').map((segment) => segment.trim());
        for (const segment of segments) {
          if (/^\*\*(Website|Web):\*\*/i.test(segment)) {
            const siteLinks = extractMarkdownLinks(segment);
            if (siteLinks[0]) website = siteLinks[0].url;
          } else if (/^\*\*(Creator|Creador):\*\*/i.test(segment)) {
            authors = extractMarkdownLinks(segment);
          }
        }
      } else {
        descriptionLines.push(line);
      }
    }

    const rawDescription = descriptionLines.join(' ').trim();
    if (!website) {
      website = extractInlineWebsite(rawDescription);
    }

    projects.push({
      slug: slugify(name),
      name,
      url,
      website,
      categoryId,
      categoryTitle,
      authors,
      description: stripInlineLinks(rawDescription)
    });
  }

  return projects;
}

function parseCreators(sectionBody: string): ParsedCreator[] {
  const creators: ParsedCreator[] = [];
  const blocks = sectionBody.split(/^### /m).slice(1);

  for (const block of blocks) {
    const lines = block
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) continue;

    const headingMatch = lines[0].match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
    if (!headingMatch) continue;

    const name = headingMatch[1].trim();
    const url = normalizeUrl(headingMatch[2]);
    const description = stripInlineLinks(lines.slice(1).join(' '));

    creators.push({
      slug: slugify(name),
      name,
      url,
      description
    });
  }

  return creators;
}

function parseLegacyTable(sectionBody: string): ParsedLegacy[] {
  const rows: ParsedLegacy[] = [];
  const lines = sectionBody.split(/\r?\n/).map((line) => line.trim());

  for (const line of lines) {
    if (!line.startsWith('|') || !line.endsWith('|')) continue;
    const cells = line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim());
    if (cells.length < 4) continue;
    if (/^:?---/.test(cells[0])) continue;

    const projectLinks = extractMarkdownLinks(cells[0]);
    if (projectLinks.length === 0) continue;

    const projectLink = projectLinks[0];
    const authors = extractMarkdownLinks(cells[1]);

    rows.push({
      slug: slugify(projectLink.name),
      name: projectLink.name,
      url: projectLink.url,
      authors,
      description: stripInlineLinks(cells[2]),
      lastActivity: cells[3]
    });
  }

  return rows;
}

export function parseReadme(markdown: string, locale: Locale): ParsedReadme {
  const sections = markdown.split(/^## /m).slice(1);
  const categories: ParsedCategory[] = [];
  const projects: ParsedProject[] = [];
  let creators: ParsedCreator[] = [];
  let legacy: ParsedLegacy[] = [];

  for (const section of sections) {
    const newlineIdx = section.search(/\r?\n/);
    const title = (newlineIdx === -1 ? section : section.slice(0, newlineIdx)).trim();
    const body = newlineIdx === -1 ? '' : section.slice(newlineIdx + 1);
    const normalized = title.toLowerCase();

    if (SKIP_SECTIONS.has(normalized)) continue;

    if (CREATOR_SECTIONS.has(normalized)) {
      creators = parseCreators(body);
      continue;
    }

    if (LEGACY_SECTIONS.has(normalized)) {
      legacy = parseLegacyTable(body);
      continue;
    }

    const categoryId = slugify(title);
    categories.push({ id: categoryId, title });
    projects.push(...parseProjectEntries(body, categoryId, title));
  }

  return {
    locale,
    categories,
    projects,
    creators,
    legacy
  };
}

export function buildCatalog(enMarkdown: string, esMarkdown: string): Catalog {
  const en = parseReadme(enMarkdown, 'en');
  const es = parseReadme(esMarkdown, 'es');

  const categories: CatalogCategory[] = en.categories.map((cat, index) => {
    const esCat = es.categories[index];
    const projectSlugs = en.projects
      .filter((project) => project.categoryId === cat.id)
      .map((project) => project.slug);
    return {
      id: cat.id,
      title: {
        en: cat.title,
        es: esCat ? esCat.title : cat.title
      },
      projectSlugs
    };
  });

  const esProjectsBySlug = new Map(es.projects.map((project) => [project.slug, project]));
  const projects: CatalogProject[] = en.projects.map((project) => {
    const esProject = esProjectsBySlug.get(project.slug);
    return {
      slug: project.slug,
      name: project.name,
      url: project.url,
      website: project.website ?? esProject?.website,
      categoryId: project.categoryId,
      authors: project.authors,
      description: {
        en: project.description,
        es: esProject ? esProject.description : project.description
      }
    };
  });

  const esCreatorsByUrl = new Map(es.creators.map((creator) => [creator.url, creator]));
  const creators: CatalogCreator[] = en.creators.map((creator) => {
    const esCreator = esCreatorsByUrl.get(creator.url);
    return {
      slug: creator.slug,
      name: creator.name,
      url: creator.url,
      description: {
        en: creator.description,
        es: esCreator ? esCreator.description : creator.description
      }
    };
  });

  const esLegacyByUrl = new Map(es.legacy.map((item) => [item.url, item]));
  const legacy: CatalogLegacy[] = en.legacy.map((item) => {
    const esItem = esLegacyByUrl.get(item.url);
    return {
      slug: item.slug,
      name: item.name,
      url: item.url,
      authors: item.authors,
      description: {
        en: item.description,
        es: esItem ? esItem.description : item.description
      },
      lastActivity: {
        en: item.lastActivity,
        es: esItem ? esItem.lastActivity : item.lastActivity
      }
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    categories,
    projects,
    creators,
    legacy
  };
}

function runCli(): void {
  const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const enMarkdown = readFileSync(resolve(rootDir, 'README.md'), 'utf-8');
  const esMarkdown = readFileSync(resolve(rootDir, 'README.es.md'), 'utf-8');
  const catalog = buildCatalog(enMarkdown, esMarkdown);
  const outPath = resolve(rootDir, 'site', 'src', 'data', 'catalog.json');
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf-8');
  console.log(
    `Generated catalog: ${catalog.categories.length} categories, ${catalog.projects.length} projects, ${catalog.creators.length} creators, ${catalog.legacy.length} legacy.`
  );
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  runCli();
}
