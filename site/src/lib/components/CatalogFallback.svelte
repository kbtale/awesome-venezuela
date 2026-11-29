<script lang="ts">
  import { categoryAccentColor } from '$lib/field/palette';
  import { COPY } from '$lib/i18n';
  import type { Catalog, Locale } from '$lib/types';
  import AvLogo from './AvLogo.svelte';

  let {
    catalog,
    locale,
    webglAvailable,
    onToggleLocale,
    onExitClassic
  }: {
    catalog: Catalog;
    locale: Locale;
    webglAvailable: boolean;
    onToggleLocale: () => void;
    onExitClassic: () => void;
  } = $props();

  const copy = $derived(COPY[locale]);
  let query = $state('');

  const normalizedQuery = $derived(query.trim().toLowerCase());
</script>

<main class="catalog-fallback">
  <header class="classic-head">
    <AvLogo />
    <div class="classic-head__actions">
      <button type="button" class="classic-btn" onclick={onToggleLocale}>
        {locale.toUpperCase()}
      </button>
      {#if webglAvailable}
        <button type="button" class="classic-btn classic-btn--gold" onclick={onExitClassic}>
          {copy.search.switchSpatial}
        </button>
      {/if}
    </div>
  </header>

  <section class="classic-hero">
    <p class="classic-kicker">{copy.hero.kicker.toUpperCase()} · {copy.hero.coords}</p>
    <h1>
      {copy.hero.line1}
      <em>{copy.hero.line2}</em>
    </h1>
    <p class="classic-lead">{copy.overview.body}</p>
    <input
      type="search"
      class="classic-search"
      placeholder={copy.search.placeholder}
      aria-label={copy.search.placeholder}
      bind:value={query}
    />
  </section>

  {#each catalog.categories as category (category.id)}
    {@const items = catalog.projects.filter(
      (project) =>
        project.categoryId === category.id &&
        (!normalizedQuery ||
          project.name.toLowerCase().includes(normalizedQuery) ||
          project.description[locale].toLowerCase().includes(normalizedQuery))
    )}
    {#if items.length > 0}
      <section class="classic-section">
        <h2 style={`border-left-color: ${categoryAccentColor(category.id)}`}>
          {category.title[locale]}
        </h2>
        <div class="classic-grid">
          {#each items as project (project.slug)}
            <article class="classic-card">
              <div class="classic-card__head">
                <a href={project.url} target="_blank" rel="noopener noreferrer">
                  {project.name} ↗
                </a>
                {#if project.website}
                  <a
                    class="classic-site"
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {copy.sheet.ctaSite} ↗
                  </a>
                {/if}
              </div>
              <p>{project.description[locale]}</p>
              <div class="classic-authors">
                {#each project.authors as author (author.url)}
                  <a href={author.url} target="_blank" rel="noopener noreferrer">@{author.name}</a>
                {/each}
              </div>
            </article>
          {/each}
        </div>
      </section>
    {/if}
  {/each}

  <section class="classic-section">
    <h2 style="border-left-color: var(--vzla-blue)">{copy.search.creatorsTab}</h2>
    <div class="classic-grid">
      {#each catalog.creators as creator (creator.slug)}
        <article class="classic-card">
          <div class="classic-card__head">
            <a href={creator.url} target="_blank" rel="noopener noreferrer">{creator.name} ↗</a>
          </div>
          <p>{creator.description[locale]}</p>
        </article>
      {/each}
    </div>
  </section>

  <section class="classic-section">
    <h2 style="border-left-color: var(--vzla-red)">{copy.archive.title}</h2>
    <div class="classic-grid">
      {#each catalog.legacy as item (item.slug)}
        <article class="classic-card">
          <div class="classic-card__head">
            <a href={item.url} target="_blank" rel="noopener noreferrer">{item.name} ↗</a>
            <span class="classic-age">{item.lastActivity[locale]}</span>
          </div>
          <p>{item.description[locale]}</p>
        </article>
      {/each}
    </div>
  </section>

  <footer class="classic-foot">
    <p>{copy.privacy.note}</p>
  </footer>
</main>

<style>
  .catalog-fallback {
    max-width: 960px;
    margin: 0 auto;
    padding: 32px 20px 80px;
    color: var(--surface-ivory);
  }

  .classic-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--line-dark);
  }

  .classic-head__actions {
    display: flex;
    gap: 8px;
  }

  .classic-btn {
    background: var(--surface-slate);
    color: var(--surface-ivory);
    border: 1px solid var(--line-dark);
    border-radius: 999px;
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }

  .classic-btn--gold {
    background: var(--vzla-gold);
    color: var(--bg-obsidian);
    border-color: var(--vzla-gold);
  }

  .classic-hero {
    padding: 40px 0 32px;
  }

  .classic-kicker {
    margin: 0 0 10px;
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.08em;
    color: var(--muted-dark);
  }

  .classic-hero h1 {
    margin: 0 0 14px;
    font-size: clamp(32px, 5vw, 54px);
    line-height: 1.08;
    letter-spacing: -0.04em;
  }

  .classic-hero em {
    display: block;
    font-family: var(--font-serif);
    font-style: italic;
    font-weight: 400;
    color: var(--vzla-gold);
  }

  .classic-lead {
    margin: 0 0 24px;
    font-size: 18px;
    color: var(--ivory-soft);
    max-width: 40em;
  }

  .classic-search {
    width: 100%;
    max-width: 440px;
    background: var(--surface-slate);
    color: var(--surface-ivory);
    border: 1px solid var(--line-dark);
    border-radius: 10px;
    padding: 12px 14px;
    font-size: 15px;
  }

  .classic-section {
    margin-top: 40px;
  }

  .classic-section h2 {
    margin: 0 0 16px;
    padding-left: 12px;
    border-left: 4px solid var(--vzla-gold);
    font-size: 22px;
    letter-spacing: -0.02em;
  }

  .classic-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
  }

  .classic-card {
    background: var(--surface-slate);
    border: 1px solid var(--line-dark);
    border-radius: 12px;
    padding: 18px;
  }

  .classic-card__head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 8px;
  }

  .classic-card__head a {
    font-size: 17px;
    font-weight: 600;
    color: var(--surface-ivory);
    text-decoration: none;
  }

  .classic-site {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--vzla-gold) !important;
  }

  .classic-card p {
    margin: 0 0 12px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--ivory-soft);
  }

  .classic-authors {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--muted-dark);
  }

  .classic-authors a {
    text-decoration: none;
  }

  .classic-age {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--muted-dark);
  }

  .classic-foot {
    margin-top: 56px;
    padding-top: 20px;
    border-top: 1px solid var(--line-dark);
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--muted-dark);
  }
</style>
