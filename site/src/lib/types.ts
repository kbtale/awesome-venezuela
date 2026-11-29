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

export type SheetSelection =
  | { kind: 'project'; project: CatalogProject; index: number }
  | { kind: 'creator'; creator: CatalogCreator; index: number }
  | { kind: 'archive'; legacy: CatalogLegacy[] }
  | { kind: 'contribute' };
