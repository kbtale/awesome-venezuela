export const PALETTE = {
  obsidian: '#0D0E12',
  slate: '#171922',
  ivory: '#EFECE4',
  mutedDark: '#8C90A0',
  gold: '#F4C430',
  blue: '#0F47AF',
  red: '#BE122A',
  mutedLight: '#5E6270',
  inkSoft: '#3E4250',
  ivorySoft: '#CCCAD4',
  brightWhite: '#FFFFFF'
} as const;

export type SurfaceTone = 'obsidian' | 'slate' | 'ivory' | 'gold' | 'blue' | 'red';

export function categoryAccentColor(categoryId: string): string {
  switch (categoryId) {
    case 'p2p-finance':
      return PALETTE.gold;
    case 'systems-runtimes':
    case 'devops-tools':
      return PALETTE.blue;
    case 'web-libraries':
    case 'mobile-apps':
    case 'osint-social':
    case 'suggested-repositories-resources':
    default:
      return PALETTE.red;
  }
}

export function surfaceInk(tone: SurfaceTone): string {
  if (tone === 'ivory' || tone === 'gold') return PALETTE.obsidian;
  return PALETTE.ivory;
}

export function surfaceMutedInk(tone: SurfaceTone): string {
  if (tone === 'ivory') return PALETTE.mutedLight;
  if (tone === 'gold') return PALETTE.obsidian;
  return PALETTE.mutedDark;
}

export function surfaceHighlightInk(tone: SurfaceTone): string {
  if (tone === 'ivory') return PALETTE.blue;
  if (tone === 'gold') return PALETTE.obsidian;
  return PALETTE.gold;
}
