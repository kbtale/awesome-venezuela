<script lang="ts">
  import { onMount } from 'svelte';
  import catalogData from '#data/catalog.json';
  import CatalogFallback from '#lib/components/CatalogFallback.svelte';
  import DetailSheet from '#lib/components/DetailSheet.svelte';
  import HudOverlay from '#lib/components/HudOverlay.svelte';
  import SearchOverlay from '#lib/components/SearchOverlay.svelte';
  import AvLogo from '#lib/components/AvLogo.svelte';
  import {
    createSpatialEngine,
    type SpatialEngine,
    type TelemetrySnapshot
  } from '#lib/field/engine';
  import type { WorldTile } from '#lib/field/packer';
  import type { Catalog, Locale, SheetSelection } from '#lib/types';

  const catalog = catalogData as Catalog;
  const LANG_STORAGE_KEY = 'awesome-ve:lang';

  let stageHost = $state<HTMLDivElement | null>(null);
  let locale = $state<Locale>('en');
  let loading = $state(true);
  let classicMode = $state(false);
  let webglAvailable = $state(true);
  let reducedMotion = $state(false);
  let emblemOpen = $state(0);
  let selection = $state<SheetSelection | null>(null);
  let searchOpen = $state(false);
  let searchFilter = $state('all');
  let telemetry = $state<TelemetrySnapshot>({
    speed: 0,
    aimLabel: null,
    hoverLabel: null,
    hoverAction: null,
    cursorX: -100,
    cursorY: -100,
    usingKeyboard: false,
    projectIndex: 0
  });

  let engine: SpatialEngine | null = null;

  function detectInitialLocale(): Locale {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang')?.toLowerCase();
    if (paramLang === 'es' || paramLang === 'en') return paramLang;
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'es' || stored === 'en') return stored;
    } catch {
      return 'en';
    }
    const preferred = navigator.languages?.[0] ?? navigator.language ?? 'en';
    return preferred.toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  function handleSelectTile(tile: WorldTile) {
    if ((tile.kind === 'project' || tile.kind === 'caption') && tile.project) {
      selection = {
        kind: 'project',
        project: tile.project,
        index: tile.projectIndex ?? 0
      };
      return;
    }
    if (tile.kind === 'creator' && tile.creator) {
      selection = {
        kind: 'creator',
        creator: tile.creator,
        index: tile.creatorIndex ?? 0
      };
      return;
    }
    if (tile.kind === 'category' && tile.category) {
      searchFilter = tile.category.id;
      searchOpen = true;
      return;
    }
    if (tile.kind === 'archive') {
      selection = { kind: 'archive', legacy: catalog.legacy };
      return;
    }
    if (tile.kind === 'contribute') {
      selection = { kind: 'contribute' };
    }
  }

  function toggleLocale() {
    const next: Locale = locale === 'en' ? 'es' : 'en';
    locale = next;
    document.documentElement.lang = next;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url);
    engine?.setLocale(next);
  }

  function openContribute() {
    engine?.flyToAnchor('contribute');
    window.setTimeout(() => {
      selection = { kind: 'contribute' };
    }, reducedMotion ? 0 : 950);
  }

  onMount(() => {
    locale = detectInitialLocale();
    document.documentElement.lang = locale;
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const fontReady = Promise.race([
      Promise.all([
        document.fonts.load('600 32px "Space Grotesk"'),
        document.fonts.load('italic 400 32px "Fraunces"'),
        document.fonts.load('400 14px "Space Mono"')
      ]),
      new Promise((resolve) => window.setTimeout(resolve, 2500))
    ]);

    void fontReady.then(() => {
      if (!stageHost) return;
      try {
        engine = createSpatialEngine(
          stageHost,
          catalog,
          locale,
          reducedMotion,
          {
            onSelectTile: handleSelectTile,
            onTelemetry: (next) => {
              telemetry = next;
            },
            onEmblemOpen: (amount) => {
              emblemOpen = amount;
            }
          }
        );
      } catch {
        webglAvailable = false;
        classicMode = true;
      } finally {
        window.requestAnimationFrame(() => {
          loading = false;
        });
      }
    });

    const onGlobalKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchFilter = 'all';
        searchOpen = !searchOpen;
        return;
      }
      if (!inInput && event.key === '/') {
        event.preventDefault();
        searchFilter = 'all';
        searchOpen = true;
        return;
      }
      if (!inInput && !searchOpen && !selection && !classicMode && event.key === 'Enter') {
        engine?.openAimedTile();
      }
    };

    window.addEventListener('keydown', onGlobalKey);
    return () => {
      window.removeEventListener('keydown', onGlobalKey);
      engine?.destroy();
    };
  });
</script>

<div class="app-root" class:is-classic={classicMode}>
  <div class="loader" class:loader--done={!loading} aria-hidden={!loading}>
    <div class="loader__inner">
      <AvLogo openAmount={loading ? 0.35 : 0} />
      <div class="loader__bar">
        <span class="loader__fill"></span>
      </div>
    </div>
  </div>

  <div class="stage-host" bind:this={stageHost} hidden={classicMode}></div>

  {#if !classicMode}
    <HudOverlay
      {locale}
      totalProjects={catalog.projects.length}
      {telemetry}
      {emblemOpen}
      {reducedMotion}
      onOrigin={() => engine?.flyToAnchor('hero')}
      onNextProject={() => engine?.flyNextProject()}
      onFields={() => engine?.flyToAnchor('fields')}
      onCreators={() => engine?.flyToAnchor('creators')}
      onSubmit={openContribute}
      onOpenSearch={() => {
        searchFilter = 'all';
        searchOpen = true;
      }}
      onToggleLocale={toggleLocale}
    />
  {/if}

  {#if classicMode}
    <CatalogFallback
      {catalog}
      {locale}
      {webglAvailable}
      onToggleLocale={toggleLocale}
      onExitClassic={() => (classicMode = false)}
    />
  {/if}

  <DetailSheet
    {selection}
    {catalog}
    {locale}
    onClose={() => {
      selection = null;
    }}
    onCopy={() => {}}
  />

  <SearchOverlay
    open={searchOpen}
    initialFilter={searchFilter}
    {catalog}
    {locale}
    {classicMode}
    onClose={() => (searchOpen = false)}
    onLocate={(tileId) => engine?.flyToTileId(tileId)}
    onInspect={(next) => {
      selection = next;
    }}
    onToggleClassic={() => (classicMode = !classicMode)}
  />
</div>

<style>
  .app-root {
    min-height: 100svh;
    background: var(--bg-obsidian);
  }

  .stage-host {
    position: fixed;
    inset: 0;
    z-index: 1;
    overflow: hidden;
  }

  .loader {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: grid;
    place-items: center;
    background: var(--bg-obsidian);
    opacity: 1;
    transition: opacity 480ms cubic-bezier(0.2, 0.8, 0.1, 1), visibility 480ms ease;
  }

  .loader--done {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }

  .loader__inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
  }

  .loader__bar {
    width: 140px;
    height: 2px;
    background: rgb(239 236 228 / 0.14);
    border-radius: 999px;
    overflow: hidden;
  }

  .loader__fill {
    display: block;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, var(--vzla-gold), var(--vzla-blue), var(--vzla-red));
    transform-origin: left center;
    animation: loader-sweep 1.1s ease-in-out infinite;
  }

  @keyframes loader-sweep {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }

  @media (prefers-reduced-motion: reduce) {
    .loader {
      transition: none;
    }

    .loader__fill {
      animation: none;
    }
  }
</style>
