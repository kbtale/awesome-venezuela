<script lang="ts">
  import { EMBLEM_PIECES, EMBLEM_STARS } from '$lib/field/logo';
  import { PALETTE } from '$lib/field/palette';

  let { openAmount = 0 }: { openAmount?: number } = $props();

  const spread = $derived(openAmount * 18 * 0.44);
  const angle = $derived(openAmount * 25);

  function pieceColor(role: 'gold' | 'blue' | 'red' | 'current'): string {
    if (role === 'gold') return PALETTE.gold;
    if (role === 'blue') return PALETTE.blue;
    if (role === 'red') return PALETTE.red;
    return 'currentColor';
  }
</script>

<span class="brand-logo">
  <svg
    class="brand__symbol"
    viewBox="0 0 100 100"
    width="28"
    height="28"
    aria-hidden="true"
  >
    {#each EMBLEM_PIECES as piece (piece.index)}
      <path
        d={piece.path}
        fill={pieceColor(piece.role)}
        data-piece={piece.index}
        data-role={piece.role}
        transform={`translate(${50 + piece.dir[0] * spread} ${50 + piece.dir[1] * spread}) rotate(${angle}) translate(-50 -50)`}
      />
    {/each}
    {#each EMBLEM_STARS as [sx, sy], i (i)}
      <circle cx={sx} cy={sy} r="2.2" fill="currentColor" />
    {/each}
  </svg>
  <span class="brand__wordmark" data-part="word">
    <span class="brand__text">awesome venezuela</span>
    <span class="brand__badge" data-part="badge">VE</span>
  </span>
</span>

<style>
  .brand-logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: var(--surface-ivory);
  }

  .brand__symbol {
    display: block;
    flex-shrink: 0;
  }

  .brand__wordmark {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .brand__text {
    font-family: var(--font-sans);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 1;
  }

  .brand__badge {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    padding: 2px 5px;
    border: 1px solid rgb(239 236 228 / 0.35);
    border-radius: 3px;
    line-height: 1;
  }

  @media (max-width: 640px) {
    .brand__wordmark {
      display: none;
    }

    .brand__symbol {
      width: 24px;
      height: 24px;
    }
  }
</style>
