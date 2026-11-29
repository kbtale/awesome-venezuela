import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Catalog, GithubEnrichment } from './parse-readme.js';

function extractRepoPath(url: string): string | null {
  const match = url.match(/^https:\/\/github\.com\/([^/]+\/[^/]+?)(?:\.git|\/)?$/);
  return match ? match[1] : null;
}

async function fetchRepoMetadata(
  repoPath: string,
  token: string
): Promise<GithubEnrichment | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${repoPath}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'awesome-venezuela-catalog-builder'
      }
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      stargazers_count?: number;
      language?: string | null;
      license?: { spdx_id?: string | null } | null;
      pushed_at?: string;
    };
    return {
      stars: typeof data.stargazers_count === 'number' ? data.stargazers_count : undefined,
      language: data.language ?? null,
      license:
        data.license?.spdx_id && data.license.spdx_id !== 'NOASSERTION'
          ? data.license.spdx_id
          : null,
      updatedAt: data.pushed_at
    };
  } catch {
    return null;
  }
}

async function runCli(): Promise<void> {
  const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const catalogPath = resolve(rootDir, 'site', 'src', 'data', 'catalog.json');

  if (!existsSync(catalogPath)) {
    console.log('Catalog file not found; skipping GitHub enrichment.');
    return;
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.log('GITHUB_TOKEN not set; skipping GitHub enrichment.');
    return;
  }

  const catalog = JSON.parse(readFileSync(catalogPath, 'utf-8')) as Catalog;
  let enrichedCount = 0;

  for (const project of catalog.projects) {
    const repoPath = extractRepoPath(project.url);
    if (!repoPath) continue;
    const metadata = await fetchRepoMetadata(repoPath, token);
    if (metadata) {
      project.github = metadata;
      enrichedCount += 1;
    }
  }

  writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf-8');
  console.log(`Enriched ${enrichedCount}/${catalog.projects.length} projects with GitHub metadata.`);
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  await runCli();
}
