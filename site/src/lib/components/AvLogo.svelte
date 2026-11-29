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
    <svg class="brand__flag" viewBox="0 0 36 24" width="24" height="16" aria-hidden="true">
      <rect width="36" height="8" y="0" fill="#F4C430" />
      <rect width="36" height="8" y="8" fill="#0F47AF" />
      <rect width="36" height="8" y="16" fill="#BE122A" />
      <circle cx="11.5" cy="14" r="0.8" fill="#EFECE4" />
      <circle cx="13.2" cy="12.2" r="0.8" fill="#EFECE4" />
      <circle cx="15.3" cy="11.1" r="0.8" fill="#EFECE4" />
      <circle cx="17.6" cy="10.7" r="0.8" fill="#EFECE4" />
      <circle cx="19.9" cy="11.1" r="0.8" fill="#EFECE4" />
      <circle cx="22.0" cy="12.2" r="0.8" fill="#EFECE4" />
      <circle cx="23.7" cy="14" r="0.8" fill="#EFECE4" />
      <circle cx="18" cy="13.2" r="0.7" fill="#EFECE4" />
    </svg>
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

  .brand__flag {
    display: block;
    border-radius: 3px;
    flex-shrink: 0;
    box-shadow: 0 0 0 1px rgb(239 236 228 / 0.18);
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
