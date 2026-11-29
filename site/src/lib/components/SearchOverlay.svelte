<script lang="ts">
  import {
    Dialog,
    DialogBackdrop,
    DialogClose,
    DialogContent,
    DialogTitle
  } from '@ui-sdk/svelte/dialog';
  import { rankProjects } from '$lib/field/packer';
  import { categoryAccentColor, PALETTE } from '$lib/field/palette';
  import { COPY } from '$lib/i18n';
  import type { Catalog, Locale, SheetSelection } from '$lib/types';

  let {
    open,
    initialFilter = 'all',
    catalog,
    locale,
    classicMode,
    onClose,
    onLocate,
    onInspect,
    onToggleClassic
  }: {
    open: boolean;
    initialFilter?: string;
    catalog: Catalog;
    locale: Locale;
    classicMode: boolean;
    onClose: () => void;
    onLocate: (tileId: string) => void;
    onInspect: (selection: SheetSelection) => void;
    onToggleClassic: () => void;
  } = $props();

  const copy = $derived(COPY[locale]);
  let query = $state('');
  let activeFilter = $state('all');

  $effect(() => {
    if (open) {
      activeFilter = initialFilter || 'all';
    }
  });

  interface SearchItem {
    id: string;
    tileId: string;
    group: string;
    color: string;
    title: string;
    description: string;
    selection: SheetSelection;
  }

  const allItems = $derived.by<SearchItem[]>(() => {
    const items: SearchItem[] = [];
    rankProjects(catalog.projects).forEach(({ project, index }) => {
      items.push({
        id: `project:${project.slug}`,
        tileId: `project:${project.slug}`,
        group: project.categoryId,
        color: categoryAccentColor(project.categoryId),
        title: project.name,
        description: project.description[locale],
        selection: { kind: 'project', project, index }
      });
    });
    catalog.creators.forEach((creator, index) => {
      items.push({
        id: `creator:${creator.slug}`,
        tileId: `creator:${creator.slug}`,
        group: 'creators',
        color: PALETTE.blue,
        title: creator.name,
        description: creator.description[locale],
        selection: { kind: 'creator', creator, index }
      });
    });
    catalog.legacy.forEach((legacyItem) => {
      items.push({
        id: `legacy:${legacyItem.slug}`,
        tileId: 'archive',
        group: 'archive',
        color: PALETTE.red,
        title: legacyItem.name,
        description: legacyItem.description[locale],
        selection: { kind: 'archive', legacy: catalog.legacy }
      });
    });
    return items;
  });

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeFilter !== 'all' && item.group !== activeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  });
</script>

<Dialog
  bind:open={
    () => open,
    (next) => {
      if (!next) onClose();
    }
  }
  modal
>
  <DialogBackdrop class="search-backdrop" />
  <DialogContent class="search-modal">
    <div class="search-modal__head">
      <DialogTitle class="search-modal__title">{copy.search.title}</DialogTitle>
      <DialogClose class="search-modal__close">{copy.sheet.close} ×</DialogClose>
    </div>

    <div class="search-modal__input-row">
      <input
        type="search"
        class="search-input"
        placeholder={copy.search.placeholder}
        aria-label={copy.search.placeholder}
        bind:value={query}
      />
      <span class="search-count">
        {filtered.length} {copy.search.results}
      </span>
    </div>

    <div class="search-tabs" role="tablist" aria-label={copy.fields.title}>
      <button
        type="button"
        role="tab"
        aria-selected={activeFilter === 'all'}
        class="tab-pill"
        class:tab-pill--active={activeFilter === 'all'}
        onclick={() => (activeFilter = 'all')}
      >
        {copy.search.all}
      </button>
      {#each catalog.categories as category (category.id)}
        <button
          type="button"
          role="tab"
          aria-selected={activeFilter === category.id}
          class="tab-pill"
          class:tab-pill--active={activeFilter === category.id}
          onclick={() => (activeFilter = category.id)}
        >
          {category.title[locale]}
        </button>
      {/each}
      <button
        type="button"
        role="tab"
        aria-selected={activeFilter === 'creators'}
        class="tab-pill"
        class:tab-pill--active={activeFilter === 'creators'}
        onclick={() => (activeFilter = 'creators')}
      >
        {copy.search.creatorsTab}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeFilter === 'archive'}
        class="tab-pill"
        class:tab-pill--active={activeFilter === 'archive'}
        onclick={() => (activeFilter = 'archive')}
      >
        {copy.search.archiveTab}
      </button>
    </div>

    <div class="search-results">
      {#if filtered.length === 0}
        <p class="search-empty">{copy.search.empty}</p>
      {:else}
        {#each filtered as item, idx (item.id)}
          <div class="result-row">
            <div class="result-row__info">
              <div class="result-row__head">
                <span class="result-index">{String(idx + 1).padStart(2, '0')}</span>
                <span class="result-dot" style={`background:${item.color}`}></span>
                <span class="result-title">{item.title}</span>
              </div>
              <p class="result-desc">{item.description}</p>
            </div>
            <div class="result-row__actions">
              {#if !classicMode}
                <button
                  type="button"
                  class="row-btn"
                  onclick={() => {
                    onClose();
                    onLocate(item.tileId);
                  }}
                >
                  {copy.search.locate}
                </button>
              {/if}
              <button
                type="button"
                class="row-btn row-btn--primary"
                onclick={() => {
                  onClose();
                  onInspect(item.selection);
                }}
              >
                {copy.search.open}
              </button>
            </div>
          </div>
        {/each}
      {/if}
    </div>

    <div class="search-modal__foot">
      <button
        type="button"
        class="classic-toggle"
        onclick={() => {
          onClose();
          onToggleClassic();
        }}
      >
        {classicMode ? copy.search.switchSpatial : copy.search.switchClassic}
      </button>
    </div>
  </DialogContent>
</Dialog>

<style>
  :global(.search-backdrop) {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: rgb(13 14 18 / 0.72);
    backdrop-filter: blur(6px);
    opacity: 1;
    transition: opacity 260ms ease;
  }

  :global(.search-backdrop[data-starting-style]),
  :global(.search-backdrop[data-ending-style]) {
    opacity: 0;
  }

  :global(.search-modal) {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
    z-index: 70;
    width: min(720px, calc(100% - 24px));
    max-height: min(82svh, 760px);
    display: flex;
    flex-direction: column;
    background: var(--surface-slate);
    color: var(--surface-ivory);
    border: 1px solid var(--line-dark);
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 28px 80px rgb(0 0 0 / 0.6);
    transition:
      transform 280ms cubic-bezier(0.2, 0.8, 0.1, 1),
      opacity 220ms ease;
  }

  :global(.search-modal[data-starting-style]),
  :global(.search-modal[data-ending-style]) {
    transform: translate(-50%, -48%) scale(0.97);
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    :global(.search-backdrop),
    :global(.search-modal) {
      transition: none;
    }
  }

  .search-modal__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }

  :global(.search-modal__title) {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  :global(.search-modal__close) {
    background: transparent;
    color: var(--muted-dark);
    border: 1px solid var(--line-dark);
    border-radius: 999px;
    padding: 6px 12px;
    font-family: var(--font-mono);
    font-size: 11px;
    text-transform: uppercase;
    cursor: pointer;
  }

  .search-modal__input-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }

  .search-input {
    flex: 1;
    background: var(--bg-obsidian);
    color: var(--surface-ivory);
    border: 1px solid var(--line-dark);
    border-radius: 10px;
    padding: 11px 14px;
    font-size: 15px;
  }

  .search-count {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--muted-dark);
    white-space: nowrap;
  }

  .search-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    flex-shrink: 0;
    padding-bottom: 12px;
    margin-bottom: 10px;
    border-bottom: 1px solid var(--line-dark);
  }

  .tab-pill {
    flex-shrink: 0;
    background: transparent;
    color: var(--muted-dark);
    border: 1px solid var(--line-dark);
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
  }

  .tab-pill--active {
    background: var(--surface-ivory);
    color: var(--bg-obsidian);
    border-color: var(--surface-ivory);
  }

  .search-results {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
    scrollbar-width: thin;
    scrollbar-color: rgb(239 236 228 / 0.25) transparent;
  }

  .search-empty {
    margin: 24px 0;
    text-align: center;
    color: var(--muted-dark);
  }

  .result-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 12px;
    border-radius: 10px;
    background: rgb(13 14 18 / 0.55);
    border: 1px solid rgb(239 236 228 / 0.08);
  }

  .result-row__info {
    min-width: 0;
    flex: 1;
  }

  .result-row__head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
  }

  .result-index {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--vzla-gold);
  }

  .result-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .result-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--surface-ivory);
  }

  .result-desc {
    margin: 0;
    font-size: 13px;
    color: var(--muted-dark);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .result-row__actions {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }

  .row-btn {
    background: transparent;
    color: var(--surface-ivory);
    border: 1px solid var(--line-dark);
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
  }

  .row-btn--primary {
    background: var(--vzla-gold);
    color: var(--bg-obsidian);
    border-color: var(--vzla-gold);
  }

  .search-modal__foot {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--line-dark);
    display: flex;
    justify-content: flex-end;
  }

  .classic-toggle {
    background: transparent;
    color: var(--vzla-gold);
    border: 1px solid rgb(244 196 48 / 0.4);
    border-radius: 999px;
    padding: 8px 14px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }
</style>
