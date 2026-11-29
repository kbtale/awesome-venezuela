import { PALETTE } from './palette';

export interface EmblemPiece {
  index: number;
  dir: [number, number];
  role: 'gold' | 'blue' | 'red' | 'current';
  path: string;
}

export const EMBLEM_PIECES: EmblemPiece[] = [
  {
    index: 0,
    dir: [-0.707, -0.707],
    role: 'gold',
    path: 'M 14 44 L 14 14 L 44 14 L 44 26 L 26 26 L 26 44 Z'
  },
  {
    index: 1,
    dir: [0.707, -0.707],
    role: 'blue',
    path: 'M 56 14 L 86 14 L 86 44 L 74 44 L 74 26 L 56 26 Z'
  },
  {
    index: 2,
    dir: [0.707, 0.707],
    role: 'red',
    path: 'M 86 56 L 86 86 L 56 86 L 56 74 L 74 74 L 74 56 Z'
  },
  {
    index: 3,
    dir: [-0.707, 0.707],
    role: 'current',
    path: 'M 44 86 L 14 86 L 14 56 L 26 56 L 26 74 L 44 74 Z'
  }
];

export const EMBLEM_STARS: Array<[number, number]> = [
  [36, 56],
  [38, 46],
  [43, 39],
  [50, 36],
  [57, 39],
  [62, 46],
  [64, 56],
  [50, 62]
];

export function resolvePieceColor(
  role: EmblemPiece['role'],
  currentColor: string
): string {
  if (role === 'gold') return PALETTE.gold;
  if (role === 'blue') return PALETTE.blue;
  if (role === 'red') return PALETTE.red;
  return currentColor;
}

export function drawEmblemCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  currentColor: string,
  openAmount = 0
): void {
  const scale = size / 100;
  const spread = openAmount * 18 * 0.44;
  const angle = (openAmount * 25 * Math.PI) / 180;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  for (const piece of EMBLEM_PIECES) {
    ctx.save();
    ctx.translate(piece.dir[0] * spread, piece.dir[1] * spread);
    ctx.rotate(angle);
    ctx.translate(-50, -50);
    ctx.fillStyle = resolvePieceColor(piece.role, currentColor);
    ctx.fill(new Path2D(piece.path));
    ctx.restore();
  }

  ctx.fillStyle = currentColor;
  for (const [sx, sy] of EMBLEM_STARS) {
    ctx.beginPath();
    ctx.arc(sx - 50, sy - 50, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
