<script lang="ts">
  import { onMount } from 'svelte';
  import { COPY } from '$lib/i18n';
  import type { TelemetrySnapshot } from '$lib/field/engine';
  import type { Locale } from '$lib/types';
  import AvLogo from './AvLogo.svelte';

  let {
    locale,
    totalProjects,
    telemetry,
    emblemOpen,
    reducedMotion,
    onOrigin,
    onNextProject,
    onFields,
    onCreators,
    onSubmit,
    onOpenSearch,
    onToggleLocale
  }: {
    locale: Locale;
    totalProjects: number;
    telemetry: TelemetrySnapshot;
    emblemOpen: number;
    reducedMotion: boolean;
    onOrigin: () => void;
    onNextProject: () => void;
    onFields: () => void;
    onCreators: () => void;
    onSubmit: () => void;
    onOpenSearch: () => void;
    onToggleLocale: () => void;
  } = $props();

  const copy = $derived(COPY[locale]);
  let vetTime = $state('--:--:--');
  let isCoarse = $state(false);

  function formatVetTime(): string {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Caracas',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());
  }

  onMount(() => {
    const updateCoarse = () => {
      isCoarse = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 640;
    };
    updateCoarse();
    window.addEventListener('resize', updateCoarse);
    vetTime = formatVetTime();
    const timer = window.setInterval(() => {
      vetTime = formatVetTime();
    }, 250);
    return () => {
      window.removeEventListener('resize', updateCoarse);
      window.clearInterval(timer);
    };
  });

  const projectCounter = $derived(
    `${String(((telemetry.projectIndex % Math.max(1, totalProjects)) + 1)).padStart(2, '0')}/${String(totalProjects).padStart(2, '0')}`
  );
</script>

<div class="vignette" aria-hidden="true"></div>

<header class="hud hud--top">
  <button
    type="button"
    class="brand"
    aria-label={copy.hud.brandAria}
    onclick={onOrigin}
  >
    <AvLogo openAmount={emblemOpen} />
  </button>

  <nav class="hud__controls" aria-label={copy.hud.navAria}>
    <button type="button" class="pill" onclick={onNextProject}>
      <span>{copy.hud.projects}</span>
      <span class="pill__mono">{projectCounter}</span>
    </button>
    <button type="button" class="pill pill--desktop" onclick={onFields}>
      {copy.hud.fields}
    </button>
    <button type="button" class="pill pill--desktop" onclick={onCreators}>
      {copy.hud.creators}
    </button>
    <button type="button" class="pill" onclick={onSubmit}>
      {copy.hud.submit}
    </button>
    <button
      type="button"
      class="pill pill--icon"
      aria-label={copy.hud.search}
      onclick={onOpenSearch}
    >
      <span class="pill__label">{copy.hud.search}</span>
      <kbd class="pill__kbd">/</kbd>
    </button>
    <button
      type="button"
      class="pill pill--lang"
      aria-label={locale === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés'}
      onclick={onToggleLocale}
    >
      <span class:lang--active={locale === 'en'}>EN</span>
      <span class="lang--sep">/</span>
      <span class:lang--active={locale === 'es'}>ES</span>
    </button>
  </nav>
</header>

{#if !isCoarse}
  {#if telemetry.usingKeyboard}
    <div class="cross cross--center" aria-hidden="true"></div>
    {#if telemetry.aimLabel}
      <div class="aim aim--center" aria-live="polite">
        <b class="aim__key">↵</b>
        <span>{copy.hud.aimPrefix} {telemetry.aimLabel.toUpperCase()}</span>
      </div>
    {/if}
  {:else}
    <div
      class="cross"
      style={`transform: translate3d(${telemetry.cursorX - 7}px, ${telemetry.cursorY - 7}px, 0)`}
      aria-hidden="true"
    ></div>
    {#if telemetry.hoverLabel}
      <div
        class="aim"
        style={`transform: translate3d(${telemetry.cursorX + 16}px, ${telemetry.cursorY + 14}px, 0)`}
        aria-hidden="true"
      >
        <span class="aim__key">{telemetry.hoverAction}</span>
        <span>{telemetry.hoverLabel.toUpperCase()}</span>
      </div>
    {/if}
  {/if}
{/if}

<footer class="hud hud--bottom">
  <div class="hint">
    <span class="hint__ring" aria-hidden="true">
      <span class="hint__dot" class:hint__dot--static={reducedMotion}></span>
    </span>
    <span class="hint__text">
      {isCoarse ? copy.hud.hintTouch : copy.hud.hintDesktop}
    </span>
  </div>

  <div class="telemetry">
    <span>{copy.hud.clockLabel} {vetTime}</span>
  </div>
</footer>

<style>
  .vignette {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 10;
    background:
      linear-gradient(to bottom, rgb(13 14 18 / 0.9) 0%, rgb(13 14 18 / 0.45) 64px, transparent 132px),
      linear-gradient(to top, rgb(13 14 18 / 0.94) 0%, rgb(13 14 18 / 0.62) 56px, transparent 136px),
      radial-gradient(120% 90% at 50% 50%, transparent 58%, rgb(13 14 18 / 0.56));
  }

  .hud {
    position: fixed;
    left: 0;
    right: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    pointer-events: none;
  }

  .hud--top {
    top: 0;
    padding: calc(var(--pad) + env(safe-area-inset-top)) var(--pad) 0;
  }

  .hud--bottom {
    bottom: 0;
    padding: 0 var(--pad) calc(var(--pad) + env(safe-area-inset-bottom));
  }

  .brand,
  .hud__controls {
    pointer-events: auto;
  }

  .brand {
    background: rgb(23 25 34 / 0.76);
    border: 1px solid var(--line-dark);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-radius: 999px;
    padding: 6px 14px 6px 8px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
  }

  .hud__controls {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: nowrap;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 14px;
    font-weight: 500;
    padding: 9px 14px;
    border-radius: 999px;
    background: rgb(23 25 34 / 0.76);
    color: var(--surface-ivory);
    border: 1px solid var(--line-dark);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease;
  }

  .pill:hover {
    background: var(--surface-ivory);
    color: var(--bg-obsidian);
    border-color: var(--surface-ivory);
  }

  .pill__mono,
  .pill--lang {
    font-family: var(--font-mono);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  .pill--lang {
    gap: 4px;
    color: var(--muted-dark);
  }

  .lang--active {
    color: var(--vzla-gold);
    font-weight: 700;
  }

  .pill--lang:hover .lang--active {
    color: var(--bg-obsidian);
  }

  .lang--sep {
    opacity: 0.45;
  }

  .pill__kbd {
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid rgb(239 236 228 / 0.25);
  }

  .pill:hover .pill__kbd {
    border-color: rgb(13 14 18 / 0.35);
  }

  .cross {
    position: fixed;
    top: 0;
    left: 0;
    width: 14px;
    height: 14px;
    z-index: 25;
    pointer-events: none;
    opacity: 0.72;
    mix-blend-mode: difference;
    will-change: transform;
  }

  .cross--center {
    top: 50%;
    left: 50%;
    margin: -7px 0 0 -7px;
  }

  .cross::before,
  .cross::after {
    content: '';
    position: absolute;
    background: var(--surface-ivory);
  }

  .cross::before {
    top: 6.5px;
    left: 0;
    right: 0;
    height: 1px;
  }

  .cross::after {
    left: 6.5px;
    top: 0;
    bottom: 0;
    width: 1px;
  }

  .aim {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 26;
    pointer-events: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 11px;
    border-radius: 999px;
    background: rgb(13 14 18 / 0.88);
    border: 1px solid var(--line-dark);
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--surface-ivory);
    will-change: transform;
  }

  .aim--center {
    top: calc(50% + 14px);
    left: calc(50% + 14px);
  }

  .aim__key {
    color: var(--vzla-gold);
    font-weight: 700;
  }

  .hint {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted-dark);
    text-shadow: 0 1px 8px rgb(13 14 18 / 0.85);
  }

  .hint__ring {
    position: relative;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid rgb(239 236 228 / 0.25);
    flex-shrink: 0;
  }

  .hint__dot {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 6px;
    height: 6px;
    margin: -3px 0 0 -3px;
    border-radius: 50%;
    background: var(--vzla-gold);
    animation: orbit-dot 3.2s ease-in-out infinite;
  }

  .hint__dot--static {
    animation: none;
  }

  @keyframes orbit-dot {
    0% { transform: translate(0, -6px); }
    25% { transform: translate(6px, 0); }
    50% { transform: translate(0, 6px); }
    75% { transform: translate(-6px, 0); }
    100% { transform: translate(0, -6px); }
  }

  .telemetry {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--surface-ivory);
    text-shadow: 0 1px 8px rgb(13 14 18 / 0.85);
  }

  @media (max-width: 640px) {
    .brand {
      padding: 6px;
    }

    .pill {
      font-size: 12px;
      padding: 7px 10px;
    }

    .pill--desktop,
    .pill__mono,
    .pill__kbd {
      display: none;
    }

    .hud__controls {
      gap: 4px;
    }
  }
</style>
