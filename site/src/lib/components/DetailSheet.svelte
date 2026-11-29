<script lang="ts">
  import {
    Dialog,
    DialogBackdrop,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle
  } from '@ui-sdk/svelte/dialog';
  import { categoryAccentColor } from '$lib/field/palette';
  import { COPY } from '$lib/i18n';
  import type { Catalog, Locale, SheetSelection } from '$lib/types';

  let {
    selection,
    catalog,
    locale,
    onClose,
    onCopy
  }: {
    selection: SheetSelection | null;
    catalog: Catalog;
    locale: Locale;
    onClose: () => void;
    onCopy: () => void;
  } = $props();

  const copy = $derived(COPY[locale]);
  let copied = $state(false);
  let copyTimer: number | undefined;

  $effect(() => {
    if (selection) {
      copied = false;
    }
  });

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
      onCopy();
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        copied = false;
      }, 2200);
    } catch {
      copied = false;
    }
  }

  function repoPath(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace(/\/$/, '');
  }

  function categoryTitle(categoryId: string): string {
    return catalog.categories.find((cat) => cat.id === categoryId)?.title[locale] ?? categoryId;
  }
</script>

<Dialog
  bind:open={
    () => selection !== null,
    (next) => {
      if (!next) onClose();
    }
  }
  modal
>
  <DialogBackdrop class="sheet-backdrop" />
  <DialogContent class={`sheet ${selection?.kind === 'contribute' ? 'sheet--wide' : ''}`}>
    {#if selection}
      <div class="sheet__top">
        <DialogClose class="sheet__close">{copy.sheet.close} ×</DialogClose>
      </div>

      {#if selection.kind === 'project'}
        {@const project = selection.project}
        <div
          class="sheet__banner"
          style={`border-top-color: ${categoryAccentColor(project.categoryId)}`}
        >
          <span class="sheet__banner-index">
            {String(selection.index + 1).padStart(2, '0')} / {String(catalog.projects.length).padStart(2, '0')}
          </span>
          <span class="sheet__banner-cat">{categoryTitle(project.categoryId)}</span>
        </div>

        <p class="sheet__kicker">
          {copy.sheet.projectLabel.toUpperCase()} {String(selection.index + 1).padStart(2, '0')} / {String(catalog.projects.length).padStart(2, '0')} · {categoryTitle(project.categoryId).toUpperCase()}
        </p>

        <DialogTitle class="sheet__title">{project.name}</DialogTitle>
        <DialogDescription class="sheet__desc">{project.description[locale]}</DialogDescription>

        <dl class="sheet__meta">
          <div class="sheet__row">
            <dt>{copy.sheet.maintainer}</dt>
            <dd class="sheet__authors">
              {#each project.authors as author (author.url)}
                <a href={author.url} target="_blank" rel="noopener noreferrer">@{author.name}</a>
              {/each}
            </dd>
          </div>
          <div class="sheet__row">
            <dt>{copy.sheet.category}</dt>
            <dd>{categoryTitle(project.categoryId)}</dd>
          </div>
          <div class="sheet__row">
            <dt>{copy.sheet.repository}</dt>
            <dd>{repoPath(project.url)}</dd>
          </div>
          {#if project.website}
            <div class="sheet__row">
              <dt>{copy.sheet.website}</dt>
              <dd>
                <a href={project.website} target="_blank" rel="noopener noreferrer">
                  {project.website.replace(/^https?:\/\//, '')}
                </a>
              </dd>
            </div>
          {/if}
          {#if project.github?.stars !== undefined}
            <div class="sheet__row">
              <dt>{copy.sheet.stats}</dt>
              <dd>
                ★ {project.github.stars}
                {#if project.github.language} · {project.github.language}{/if}
                {#if project.github.license} · {project.github.license}{/if}
              </dd>
            </div>
          {/if}
        </dl>

        <div class="sheet__actions">
          <a class="cta cta--primary" href={project.url} target="_blank" rel="noopener noreferrer">
            <span>{copy.sheet.ctaRepo}</span>
            <span class="cta__arrow" aria-hidden="true">↗</span>
          </a>
          {#if project.website}
            <a class="cta cta--secondary" href={project.website} target="_blank" rel="noopener noreferrer">
              <span>{copy.sheet.ctaSite}</span>
              <span class="cta__arrow" aria-hidden="true">↗</span>
            </a>
          {/if}
          <button
            type="button"
            class="cta cta--copy"
            class:is-copied={copied}
            onclick={() => copyText(project.url)}
          >
            <span class="copy__ink" aria-hidden="true"></span>
            <span class="copy__label">{copied ? copy.sheet.copied : copy.sheet.copy}</span>
          </button>
        </div>
      {:else if selection.kind === 'creator'}
        {@const creator = selection.creator}
        <p class="sheet__kicker">
          {copy.sheet.creatorLabel.toUpperCase()} {String(selection.index + 1).padStart(2, '0')} / {String(catalog.creators.length).padStart(2, '0')} · YOUTUBE
        </p>
        <DialogTitle class="sheet__title">{creator.name}</DialogTitle>
        <DialogDescription class="sheet__desc">{creator.description[locale]}</DialogDescription>
        <div class="sheet__actions">
          <a class="cta cta--primary" href={creator.url} target="_blank" rel="noopener noreferrer">
            <span>{copy.sheet.ctaChannel}</span>
            <span class="cta__arrow" aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            class="cta cta--copy"
            class:is-copied={copied}
            onclick={() => copyText(creator.url)}
          >
            <span class="copy__ink" aria-hidden="true"></span>
            <span class="copy__label">{copied ? copy.sheet.copied : copy.sheet.copy}</span>
          </button>
        </div>
      {:else if selection.kind === 'archive'}
        <p class="sheet__kicker">
          {copy.archive.kicker.toUpperCase()} · {String(selection.legacy.length).padStart(2, '0')}
        </p>
        <DialogTitle class="sheet__title">{copy.archive.title}</DialogTitle>
        <DialogDescription class="sheet__desc">{copy.archive.subtitle}</DialogDescription>
        <div class="archive-list">
          {#each selection.legacy as item (item.slug)}
            <article class="archive-item">
              <div class="archive-item__head">
                <a href={item.url} target="_blank" rel="noopener noreferrer">{item.name} ↗</a>
                <span class="archive-item__age">{item.lastActivity[locale]}</span>
              </div>
              <p class="archive-item__desc">{item.description[locale]}</p>
            </article>
          {/each}
        </div>
      {:else if selection.kind === 'contribute'}
        <p class="sheet__kicker">{copy.contribute.kicker.toUpperCase()}</p>
        <DialogTitle class="sheet__title sheet__title--wide">{copy.contribute.sheetTitle}</DialogTitle>
        <DialogDescription class="sheet__desc">{copy.contribute.sheetLead}</DialogDescription>
        <a
          class="contribute-link"
          href="https://github.com/kbtale/awesome-venezuela/issues/new?template=project_submission.yml"
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.contribute.openIssue} ↗
        </a>
        <div class="sheet__actions">
          <button
            type="button"
            class="cta cta--copy"
            class:is-copied={copied}
            onclick={() => copyText('git clone https://github.com/kbtale/awesome-venezuela.git')}
          >
            <span class="copy__ink" aria-hidden="true"></span>
            <span class="copy__label">{copied ? copy.sheet.copied : copy.contribute.copyClone}</span>
          </button>
          <a
            class="cta cta--secondary"
            href="https://github.com/kbtale/awesome-venezuela/blob/main/CONTRIBUTING.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{copy.contribute.guidelines}</span>
            <span class="cta__arrow" aria-hidden="true">↗</span>
          </a>
        </div>
        <p class="sheet__privacy">{copy.privacy.note}</p>
      {/if}
    {/if}
  </DialogContent>
</Dialog>

<style>
  :global(.sheet-backdrop) {
    position: fixed;
    inset: 0;
    z-index: 40;
    background: rgb(13 14 18 / 0.58);
    opacity: 1;
    transition: opacity 420ms cubic-bezier(0.2, 0.8, 0.1, 1);
  }

  :global(.sheet-backdrop[data-starting-style]),
  :global(.sheet-backdrop[data-ending-style]) {
    opacity: 0;
  }

  :global(.sheet) {
    position: fixed;
    top: 12px;
    right: 12px;
    bottom: 12px;
    z-index: 50;
    width: min(500px, calc(100% - 24px));
    border-radius: 14px;
    background: var(--surface-ivory);
    color: var(--bg-obsidian);
    padding: 24px;
    overflow-y: auto;
    box-shadow: 0 24px 64px rgb(0 0 0 / 0.45);
    transform: translate3d(0, 0, 0);
    opacity: 1;
    transition:
      transform 560ms cubic-bezier(0.2, 0.8, 0.1, 1),
      opacity 360ms ease;
    will-change: transform, opacity;
  }

  :global(.sheet[data-starting-style]),
  :global(.sheet[data-ending-style]) {
    transform: translate3d(calc(100% + 24px), 0, 0);
    opacity: 0;
  }

  :global(.sheet--wide) {
    width: min(680px, calc(100% - 24px));
  }

  .sheet__top {
    position: sticky;
    top: 0;
    display: flex;
    justify-content: flex-end;
    z-index: 2;
    margin-bottom: 16px;
  }

  :global(.sheet__close) {
    background: var(--bg-obsidian);
    color: var(--surface-ivory);
    border: 0;
    border-radius: 999px;
    padding: 7px 14px;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .sheet__banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px;
    border-radius: 10px;
    background: var(--surface-slate);
    color: var(--surface-ivory);
    border-top: 4px solid var(--vzla-blue);
    margin-bottom: 18px;
    font-family: var(--font-mono);
    font-size: 12px;
  }

  .sheet__banner-index {
    color: var(--vzla-gold);
  }

  .sheet__kicker {
    margin: 0 0 8px;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--muted-light);
  }

  :global(.sheet__title) {
    margin: 0 0 12px;
    font-size: clamp(30px, 4vw, 42px);
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 1.06;
    color: var(--bg-obsidian);
  }

  :global(.sheet__title--wide) {
    font-size: clamp(34px, 4.4vw, 52px);
  }

  :global(.sheet__desc) {
    margin: 0 0 22px;
    font-size: 17px;
    line-height: 1.5;
    max-width: 36em;
    color: var(--ink-soft);
  }

  .sheet__meta {
    margin: 0 0 24px;
    border-top: 1px solid var(--line-light);
  }

  .sheet__row {
    display: grid;
    grid-template-columns: 8em 1fr;
    gap: 12px;
    padding: 11px 0;
    border-bottom: 1px solid var(--line-light);
    align-items: baseline;
  }

  .sheet__row dt {
    font-family: var(--font-mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted-light);
  }

  .sheet__row dd {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    color: var(--bg-obsidian);
    word-break: break-word;
  }

  .sheet__authors {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .sheet__row a {
    color: var(--vzla-blue);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .sheet__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 8px;
  }

  .cta {
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 18px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease;
  }

  .cta--primary {
    background: var(--bg-obsidian);
    color: var(--surface-ivory);
    border: 1px solid var(--bg-obsidian);
  }

  .cta--primary:hover {
    background: var(--vzla-gold);
    color: var(--bg-obsidian);
    border-color: var(--vzla-gold);
  }

  .cta--primary:hover .cta__arrow {
    transform: translate(3px, -3px);
  }

  .cta__arrow {
    display: inline-block;
    transition: transform 180ms ease;
  }

  .cta--secondary,
  .cta--copy {
    background: transparent;
    color: var(--bg-obsidian);
    border: 1px solid var(--bg-obsidian);
  }

  .cta--secondary:hover {
    background: rgb(13 14 18 / 0.08);
  }

  .copy__ink {
    position: absolute;
    inset: 0;
    background: var(--bg-obsidian);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 420ms cubic-bezier(0.2, 0.8, 0.1, 1);
  }

  .cta--copy.is-copied .copy__ink {
    transform: scaleX(1);
  }

  .copy__label {
    position: relative;
    z-index: 1;
  }

  .cta--copy.is-copied .copy__label {
    color: var(--vzla-gold);
  }

  .contribute-link {
    display: inline-block;
    margin: 4px 0 24px;
    font-size: clamp(24px, 3.4vw, 40px);
    font-weight: 600;
    letter-spacing: -0.03em;
    color: var(--bg-obsidian);
    text-decoration: none;
    background-image: linear-gradient(var(--vzla-blue), var(--vzla-blue));
    background-repeat: no-repeat;
    background-position: 0 100%;
    background-size: 100% 3px;
    padding-bottom: 4px;
  }

  .sheet__privacy {
    margin: 24px 0 0;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--muted-light);
  }

  .archive-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .archive-item {
    padding-top: 14px;
    border-top: 1px solid var(--line-light);
  }

  .archive-item__head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 6px;
  }

  .archive-item__head a {
    font-size: 18px;
    font-weight: 600;
    color: var(--vzla-blue);
    text-decoration: none;
  }

  .archive-item__age {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--muted-light);
  }

  .archive-item__desc {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: var(--ink-soft);
  }

  @media (max-width: 640px) {
    :global(.sheet),
    :global(.sheet--wide) {
      top: auto;
      left: 8px;
      right: 8px;
      bottom: 8px;
      width: auto;
      max-height: 86svh;
    }

    :global(.sheet[data-starting-style]),
    :global(.sheet[data-ending-style]) {
      transform: translate3d(0, calc(100% + 16px), 0);
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(.sheet-backdrop),
    :global(.sheet) {
      transition: none;
    }
  }
</style>
