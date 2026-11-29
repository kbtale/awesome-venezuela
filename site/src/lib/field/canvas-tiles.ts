import * as THREE from 'three';
import { COPY } from '../i18n';
import type { Catalog, Locale } from '../types';
import { drawEmblemCanvas } from './logo';
import type { WorldTile } from './packer';
import {
  PALETTE,
  categoryAccentColor,
  surfaceHighlightInk,
  surfaceInk,
  surfaceMutedInk,
  type SurfaceTone
} from './palette';

export interface TileTexturePair {
  tex: THREE.CanvasTexture;
  tex2?: THREE.CanvasTexture;
  redraw: (locale: Locale, openAmount?: number) => void;
  dispose: () => void;
}

const PAD = 32;
const CAP_PAD = 4;

function inkBox(ctx: CanvasRenderingContext2D, text: string) {
  const m = ctx.measureText(text);
  const left = m.actualBoundingBoxLeft ?? 0;
  const right = m.actualBoundingBoxRight ?? m.width;
  const ascent = m.actualBoundingBoxAscent ?? 0;
  const descent = m.actualBoundingBoxDescent ?? 0;
  return { left, right, width: left + right, ascent, descent };
}

function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
  fontTemplate: (px: number) => string,
  minSize = 14
): number {
  let current = size;
  while (current > minSize) {
    ctx.font = fontTemplate(current);
    if (inkBox(ctx, text).width <= maxWidth) return current;
    current -= 2;
  }
  ctx.font = fontTemplate(minSize);
  return minSize;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    let last = lines[maxLines - 1];
    while (last.length > 4 && ctx.measureText(`${last}...`).width > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    if (words.join(' ').length > lines.join(' ').length) {
      lines[maxLines - 1] = `${last}...`;
    }
  }
  return lines;
}

function drawLeft(ctx: CanvasRenderingContext2D, text: string, x: number, y: number): void {
  const box = inkBox(ctx, text);
  ctx.fillText(text, x + box.left, y);
}

function drawRight(ctx: CanvasRenderingContext2D, text: string, rightX: number, y: number): void {
  const box = inkBox(ctx, text);
  ctx.fillText(text, rightX - box.right, y);
}

function hashSlug(slug: string): number {
  let hash = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function getCaracasClock(): string {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Caracas',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  return formatter.format(new Date());
}

function createCanvasSurface(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  return { canvas, ctx, tex };
}

function drawKineticMotif(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  accent: string,
  hoverState: boolean
): void {
  ctx.save();
  const stripeCount = 26;
  const bandX = w * 0.56;
  const bandW = w - bandX - PAD;
  const spacing = bandW / stripeCount;
  ctx.strokeStyle = hoverState ? accent : PALETTE.ivory;
  ctx.globalAlpha = hoverState ? 0.22 : 0.08;
  ctx.lineWidth = 1.5;

  const angleOffset = ((seed % 7) - 3) * 14;
  for (let i = 0; i < stripeCount; i += 1) {
    const x = bandX + i * spacing;
    ctx.beginPath();
    ctx.moveTo(x + angleOffset, PAD);
    ctx.lineTo(x - angleOffset, h - PAD);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlagCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const band = h / 3;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.clip();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x, y, w, band);
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(x, y + band, w, band);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(x, y + band * 2, w, band);

  ctx.fillStyle = PALETTE.ivory;
  const cx = x + w / 2;
  const cy = y + band * 1.9;
  const radius = w * 0.24;
  for (let i = 0; i < 8; i += 1) {
    const theta = Math.PI + ((i + 0.5) / 8) * Math.PI;
    const sx = cx + Math.cos(theta) * radius;
    const sy = cy + Math.sin(theta) * radius * 0.58;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintHero(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  locale: Locale,
  openAmount: number
): void {
  const copy = COPY[locale];
  ctx.fillStyle = PALETTE.ivory;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = PALETTE.obsidian;
  ctx.font = '700 15px "Space Mono", monospace';
  drawLeft(ctx, copy.hero.kicker.toUpperCase(), PAD, PAD + 14);

  const emblemSize = 96;
  const emblemX = PAD + emblemSize / 2;
  const emblemY = h * 0.45;
  drawEmblemCanvas(ctx, emblemX, emblemY, emblemSize, PALETTE.obsidian, openAmount);

  ctx.fillStyle = PALETTE.obsidian;
  const wordSize = fitFont(
    ctx,
    'awesome venezuela',
    w - PAD * 2 - emblemSize - 104,
    56,
    (px) => `700 ${px}px "Space Grotesk", sans-serif`
  );
  ctx.font = `700 ${wordSize}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, 'awesome venezuela', PAD + emblemSize + 24, emblemY + wordSize * 0.32);

  drawFlagCanvas(ctx, w - PAD - 52, emblemY - 17, 52, 34);

  const line1Size = fitFont(
    ctx,
    copy.hero.line1,
    w - PAD * 2,
    40,
    (px) => `500 ${px}px "Space Grotesk", sans-serif`
  );
  ctx.fillStyle = PALETTE.obsidian;
  ctx.font = `500 ${line1Size}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, copy.hero.line1, PAD, h - PAD - 68);

  const line2Size = fitFont(
    ctx,
    copy.hero.line2,
    w - PAD * 2,
    46,
    (px) => `italic 400 ${px}px "Fraunces", serif`
  );
  ctx.fillStyle = PALETTE.blue;
  ctx.font = `italic 400 ${line2Size}px "Fraunces", serif`;
  drawLeft(ctx, copy.hero.line2, PAD, h - PAD - 22);

  const barY = h - PAD + 4;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(PAD, barY, 32, 3);
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(PAD + 32, barY, 32, 3);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(PAD + 64, barY, 32, 3);
}

function paintOverview(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  locale: Locale,
  catalog: Catalog
): void {
  const copy = COPY[locale];
  ctx.fillStyle = PALETTE.slate;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = PALETTE.mutedDark;
  ctx.font = '400 13px "Space Mono", monospace';
  drawLeft(ctx, copy.overview.kicker.toUpperCase(), PAD, PAD + 14);

  ctx.fillStyle = PALETTE.ivory;
  ctx.font = '500 32px "Space Grotesk", sans-serif';
  const lines = wrapLines(ctx, copy.overview.body, w - PAD * 2, 6);
  lines.forEach((line, index) => {
    drawLeft(ctx, line, PAD, PAD + 78 + index * 42);
  });

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'italic 400 34px "Fraunces", serif';
  const accentLines = wrapLines(ctx, copy.overview.accent, w - PAD * 2, 3);
  const accentStartY = h - PAD - 62 - (accentLines.length - 1) * 40;
  accentLines.forEach((line, index) => {
    drawLeft(ctx, line, PAD, accentStartY + index * 40);
  });

  ctx.fillStyle = PALETTE.mutedDark;
  ctx.font = '400 12px "Space Mono", monospace';
  const summary = `${String(catalog.projects.length).padStart(2, '0')} ${copy.overview.projectsWord} · ${String(catalog.creators.length).padStart(2, '0')} ${copy.overview.creatorsWord} · ${String(catalog.legacy.length).padStart(2, '0')} ${copy.overview.archiveWord}`;
  drawLeft(ctx, summary, PAD, h - PAD);
}

function paintMadeInVenezuela(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  locale: Locale
): void {
  const copy = COPY[locale];
  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(239, 236, 228, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  drawFlagCanvas(ctx, (w - 42) / 2, PAD + 14, 42, 28);

  const text = copy.filler.madeInVenezuela;
  const size = fitFont(
    ctx,
    text,
    w - PAD * 2 - 16,
    38,
    (px) => `italic 400 ${px}px "Fraunces", serif`,
    22
  );
  ctx.fillStyle = PALETTE.ivory;
  ctx.font = `italic 400 ${size}px "Fraunces", serif`;
  const box = inkBox(ctx, text);
  ctx.fillText(text, (w - box.width) / 2, h * 0.62);

  const barW = 90;
  const barX = (w - barW) / 2;
  const barY = h - PAD - 12;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(barX, barY, 30, 3);
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(barX + 30, barY, 30, 3);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(barX + 60, barY, 30, 3);
}

function paintClock(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  locale: Locale
): void {
  const copy = COPY[locale];
  ctx.fillStyle = PALETTE.slate;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = PALETTE.mutedDark;
  ctx.font = '400 13px "Space Mono", monospace';
  drawLeft(ctx, copy.clock.tileLabel.toUpperCase(), PAD, PAD + 14);

  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.arc(w - PAD - 6, PAD + 8, 6, 0, Math.PI * 2);
  ctx.fill();

  const time = getCaracasClock();
  ctx.fillStyle = PALETTE.ivory;
  const size = fitFont(
    ctx,
    time,
    w - PAD * 2,
    98,
    (px) => `700 ${px}px "Space Mono", monospace`
  );
  ctx.font = `700 ${size}px "Space Mono", monospace`;
  drawLeft(ctx, time, PAD, h - PAD - 8);
}

function paintFieldsHeader(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  locale: Locale,
  categoryCount: number
): void {
  const copy = COPY[locale];
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = PALETTE.obsidian;
  ctx.font = '700 13px "Space Mono", monospace';
  drawLeft(
    ctx,
    `${copy.fields.kicker.toUpperCase()} · ${String(categoryCount).padStart(2, '0')}`,
    PAD,
    PAD + 14
  );

  const titleSize = fitFont(
    ctx,
    copy.fields.title,
    w - PAD * 2,
    60,
    (px) => `600 ${px}px "Space Grotesk", sans-serif`
  );
  ctx.font = `600 ${titleSize}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, copy.fields.title, PAD, h - PAD - 4);
}

function paintCategoryCard(
  ctx: CanvasRenderingContext2D,
  tile: WorldTile,
  locale: Locale,
  catalog: Catalog
): void {
  const category = tile.category!;
  const idx = tile.categoryIndex ?? 0;
  const tones: SurfaceTone[] = ['ivory', 'slate', 'blue', 'red'];
  const tone = tones[idx % tones.length];
  const bg =
    tone === 'ivory'
      ? PALETTE.ivory
      : tone === 'slate'
        ? PALETTE.slate
        : tone === 'blue'
          ? PALETTE.blue
          : PALETTE.red;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, tile.w, tile.h);

  const ink = surfaceInk(tone);
  const muted = surfaceMutedInk(tone);
  const highlight = surfaceHighlightInk(tone);

  ctx.fillStyle = muted;
  ctx.font = '400 13px "Space Mono", monospace';
  drawLeft(
    ctx,
    `${String(idx + 1).padStart(2, '0')} / ${String(catalog.categories.length).padStart(2, '0')}`,
    PAD,
    PAD + 14
  );

  const title = category.title[locale];
  const titleSize = fitFont(
    ctx,
    title,
    tile.w - PAD * 2,
    30,
    (px) => `700 ${px}px "Space Grotesk", sans-serif`,
    20
  );
  ctx.fillStyle = ink;
  ctx.font = `700 ${titleSize}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, title, PAD, PAD + 58);

  const projectNames = category.projectSlugs
    .map((slug) => catalog.projects.find((item) => item.slug === slug)?.name)
    .filter((name): name is string => Boolean(name));

  ctx.font = '500 16px "Space Grotesk", sans-serif';
  projectNames.forEach((name, itemIndex) => {
    const y = PAD + 102 + itemIndex * 28;
    ctx.fillStyle = highlight;
    drawLeft(ctx, '·', PAD, y);
    ctx.fillStyle = ink;
    drawLeft(ctx, name, PAD + 16, y);
  });
}

function paintProjectPoster(
  ctx: CanvasRenderingContext2D,
  tile: WorldTile,
  locale: Locale,
  catalog: Catalog,
  hoverState: boolean
): void {
  const project = tile.project!;
  const index = tile.projectIndex ?? 0;
  const accent = categoryAccentColor(project.categoryId);
  const category = catalog.categories.find((cat) => cat.id === project.categoryId);
  const wide = tile.w > 500;

  ctx.fillStyle = hoverState ? '#1D202C' : PALETTE.slate;
  ctx.fillRect(0, 0, tile.w, tile.h);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, tile.w, 5);

  drawKineticMotif(ctx, tile.w, tile.h, hashSlug(project.slug), accent, hoverState);

  ctx.fillStyle = PALETTE.mutedDark;
  ctx.font = '400 13px "Space Mono", monospace';
  const indexText = `${String(index + 1).padStart(2, '0')} / ${String(catalog.projects.length).padStart(2, '0')}`;
  drawLeft(ctx, indexText, PAD, PAD + 16);

  const catLabel = (category ? category.title[locale] : project.categoryId).toUpperCase();
  ctx.fillStyle = accent === PALETTE.gold ? PALETTE.gold : PALETTE.ivory;
  drawRight(ctx, catLabel, tile.w - PAD, PAD + 16);

  const maxTitleSize = wide ? 56 : 38;
  const titleSize = fitFont(
    ctx,
    project.name,
    tile.w - PAD * 2,
    maxTitleSize,
    (px) => `700 ${px}px "Space Grotesk", sans-serif`,
    22
  );
  ctx.fillStyle = PALETTE.ivory;
  ctx.font = `700 ${titleSize}px "Space Grotesk", sans-serif`;
  const titleY = wide ? tile.h * 0.44 : tile.h * 0.38;
  drawLeft(ctx, project.name, PAD, titleY);

  ctx.fillStyle = PALETTE.ivorySoft;
  ctx.font = wide
    ? '400 19px "Space Grotesk", sans-serif'
    : '400 16px "Space Grotesk", sans-serif';
  const descLines = wrapLines(
    ctx,
    project.description[locale],
    wide ? tile.w * 0.68 : tile.w - PAD * 2,
    wide ? 3 : 4
  );
  descLines.forEach((line, lineIdx) => {
    drawLeft(ctx, line, PAD, titleY + 38 + lineIdx * (wide ? 27 : 23));
  });

  const authorSummary =
    project.authors.length > 1
      ? `@${project.authors[0].name} +${project.authors.length - 1}`
      : project.authors[0]
        ? `@${project.authors[0].name}`
        : '';

  ctx.fillStyle = PALETTE.mutedDark;
  ctx.font = '400 13px "Space Mono", monospace';
  drawLeft(ctx, authorSummary, PAD, tile.h - PAD);

  if (project.github?.stars !== undefined) {
    const meta = [
      project.github.language?.toUpperCase(),
      `★ ${project.github.stars}`
    ]
      .filter(Boolean)
      .join(' · ');
    ctx.fillStyle = PALETTE.gold;
    drawRight(ctx, meta, tile.w - PAD, tile.h - PAD);
  }
}

function paintCaptionStrip(
  ctx: CanvasRenderingContext2D,
  tile: WorldTile,
  hoverState: boolean
): void {
  const project = tile.project!;
  const index = tile.projectIndex ?? 0;

  ctx.fillStyle = PALETTE.obsidian;
  ctx.fillRect(0, 0, tile.w, tile.h);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 13px "Space Mono", monospace';
  drawLeft(ctx, String(index + 1).padStart(2, '0'), CAP_PAD, tile.h * 0.62);

  const titleMaxW = tile.w - 150;
  const titleSize = fitFont(
    ctx,
    project.name,
    titleMaxW,
    24,
    (px) => `600 ${px}px "Space Grotesk", sans-serif`,
    15
  );
  ctx.fillStyle = hoverState ? PALETTE.brightWhite : PALETTE.ivory;
  ctx.font = `600 ${titleSize}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, project.name, CAP_PAD + 34, tile.h * 0.64);

  if (hoverState) {
    const box = inkBox(ctx, project.name);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(CAP_PAD + 34, tile.h * 0.64 + 6, Math.min(box.width, titleMaxW), 2);
  }

  ctx.fillStyle = hoverState ? PALETTE.gold : PALETTE.mutedDark;
  ctx.font = '400 12px "Space Mono", monospace';
  drawRight(ctx, 'GITHUB ↗', tile.w - CAP_PAD, tile.h * 0.62);
}

function paintCreatorsHeader(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  locale: Locale,
  creatorCount: number
): void {
  const copy = COPY[locale];
  ctx.fillStyle = PALETTE.blue;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 13px "Space Mono", monospace';
  drawLeft(
    ctx,
    `${copy.creators.kicker.toUpperCase()} · ${String(creatorCount).padStart(2, '0')}`,
    PAD,
    PAD + 14
  );

  ctx.fillStyle = PALETTE.ivory;
  ctx.font = '600 44px "Space Grotesk", sans-serif';
  drawLeft(ctx, copy.creators.line1, PAD, h - PAD - 52);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'italic 400 44px "Fraunces", serif';
  drawLeft(ctx, copy.creators.line2, PAD, h - PAD - 6);
}

function paintCreatorCard(
  ctx: CanvasRenderingContext2D,
  tile: WorldTile,
  locale: Locale,
  hoverState: boolean
): void {
  const creator = tile.creator!;
  const idx = tile.creatorIndex ?? 0;
  const isIvory = idx % 2 === 1;
  ctx.fillStyle = isIvory ? PALETTE.ivory : hoverState ? '#1E212E' : PALETTE.slate;
  ctx.fillRect(0, 0, tile.w, tile.h);

  const ink = isIvory ? PALETTE.obsidian : PALETTE.ivory;
  const muted = isIvory ? PALETTE.mutedLight : PALETTE.mutedDark;

  ctx.fillStyle = isIvory ? PALETTE.red : PALETTE.gold;
  ctx.font = '700 12px "Space Mono", monospace';
  drawLeft(ctx, `YOUTUBE · ${String(idx + 1).padStart(2, '0')}`, PAD, PAD + 14);

  const nameSize = fitFont(
    ctx,
    creator.name,
    tile.w - PAD * 2,
    28,
    (px) => `700 ${px}px "Space Grotesk", sans-serif`,
    18
  );
  ctx.fillStyle = ink;
  ctx.font = `700 ${nameSize}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, creator.name, PAD, PAD + 66);

  ctx.fillStyle = muted;
  ctx.font = '400 16px "Space Grotesk", sans-serif';
  const lines = wrapLines(ctx, creator.description[locale], tile.w - PAD * 2, 4);
  lines.forEach((line, lineIdx) => {
    drawLeft(ctx, line, PAD, PAD + 104 + lineIdx * 24);
  });

  ctx.fillStyle = isIvory ? PALETTE.blue : PALETTE.gold;
  ctx.font = '700 12px "Space Mono", monospace';
  drawRight(ctx, 'CHANNEL ↗', tile.w - PAD, tile.h - PAD);
}

function paintArchive(
  ctx: CanvasRenderingContext2D,
  tile: WorldTile,
  locale: Locale
): void {
  const copy = COPY[locale];
  const legacy = tile.legacy ?? [];
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(0, 0, tile.w, tile.h);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 13px "Space Mono", monospace';
  drawLeft(
    ctx,
    `${copy.archive.kicker.toUpperCase()} · ${String(legacy.length).padStart(2, '0')}`,
    PAD,
    PAD + 14
  );

  ctx.fillStyle = PALETTE.ivory;
  ctx.font = '700 40px "Space Grotesk", sans-serif';
  drawLeft(ctx, copy.archive.title, PAD, PAD + 68);

  legacy.forEach((item, index) => {
    const y = PAD + 128 + index * 72;
    ctx.fillStyle = PALETTE.ivory;
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    drawLeft(ctx, item.name, PAD, y);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = '400 12px "Space Mono", monospace';
    drawRight(ctx, item.lastActivity[locale].toUpperCase(), tile.w - PAD, y);

    ctx.fillStyle = 'rgba(239, 236, 228, 0.8)';
    ctx.font = '400 14px "Space Grotesk", sans-serif';
    const desc = wrapLines(ctx, item.description[locale], tile.w - PAD * 2, 1)[0] ?? '';
    drawLeft(ctx, desc, PAD, y + 24);
  });
}

function paintContribute(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  locale: Locale
): void {
  const copy = COPY[locale];
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = PALETTE.obsidian;
  ctx.font = '700 13px "Space Mono", monospace';
  drawLeft(ctx, copy.contribute.kicker.toUpperCase(), PAD, PAD + 14);
  drawRight(ctx, copy.contribute.hint.toUpperCase(), w - PAD, PAD + 14);

  const l1 = fitFont(
    ctx,
    copy.contribute.line1,
    w - PAD * 2,
    68,
    (px) => `600 ${px}px "Space Grotesk", sans-serif`,
    36
  );
  ctx.font = `600 ${l1}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, copy.contribute.line1, PAD, h * 0.44);

  const l2 = fitFont(
    ctx,
    copy.contribute.line2,
    w - PAD * 2,
    74,
    (px) => `italic 400 ${px}px "Fraunces", serif`,
    38
  );
  ctx.font = `italic 400 ${l2}px "Fraunces", serif`;
  drawLeft(ctx, copy.contribute.line2, PAD, h * 0.64);

  const repoSize = fitFont(
    ctx,
    'kbtale/awesome-venezuela',
    w - PAD * 2,
    44,
    (px) => `600 ${px}px "Space Grotesk", sans-serif`,
    24
  );
  ctx.font = `600 ${repoSize}px "Space Grotesk", sans-serif`;
  drawLeft(ctx, 'kbtale/awesome-venezuela', PAD, h - PAD - 12);
  const box = inkBox(ctx, 'kbtale/awesome-venezuela');
  ctx.fillRect(PAD, h - PAD - 4, box.width, 4);
}

function paintFiller(
  ctx: CanvasRenderingContext2D,
  tile: WorldTile,
  locale: Locale
): void {
  const copy = COPY[locale];
  const variant = tile.fillerVariant ?? 0;

  if (variant === 0) {
    ctx.fillStyle = PALETTE.obsidian;
    ctx.fillRect(0, 0, tile.w, tile.h);
    ctx.strokeStyle = 'rgba(239, 236, 228, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 14, tile.w - 28, tile.h - 28);
    ctx.fillStyle = PALETTE.ivory;
    ctx.font = 'italic 400 32px "Fraunces", serif';
    const box = inkBox(ctx, copy.filler.builtHere);
    ctx.fillText(copy.filler.builtHere, (tile.w - box.width) / 2, tile.h / 2 + 10);
    return;
  }

  if (variant === 1) {
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(0, 0, tile.w, tile.h);
    const size = Math.min(tile.w, tile.h) * 0.56;
    drawEmblemCanvas(ctx, tile.w / 2, tile.h / 2, size, PALETTE.obsidian, 0);
    return;
  }

  if (variant === 2) {
    ctx.fillStyle = PALETTE.slate;
    ctx.fillRect(0, 0, tile.w, tile.h);
    const words = copy.filler.disciplines;
    const step = Math.min(46, (tile.h - PAD * 2) / words.length);
    words.forEach((word, index) => {
      ctx.fillStyle = index === 1 ? PALETTE.ivory : 'rgba(239, 236, 228, 0.22)';
      ctx.font = '700 30px "Space Grotesk", sans-serif';
      drawLeft(ctx, word, PAD, PAD + 34 + index * step);
    });
    return;
  }

  if (variant === 3) {
    ctx.fillStyle = PALETTE.blue;
    ctx.fillRect(0, 0, tile.w, tile.h);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 13px "Space Mono", monospace';
    drawLeft(ctx, 'VENEZUELA · OSS', PAD, PAD + 14);
    ctx.fillStyle = PALETTE.ivory;
    const size = fitFont(
      ctx,
      copy.filler.openSource,
      tile.w - PAD * 2,
      36,
      (px) => `600 ${px}px "Space Grotesk", sans-serif`,
      22
    );
    ctx.font = `600 ${size}px "Space Grotesk", sans-serif`;
    drawLeft(ctx, copy.filler.openSource, PAD, tile.h - PAD);
    return;
  }

  ctx.fillStyle = PALETTE.ivory;
  ctx.fillRect(0, 0, tile.w, tile.h);
  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '700 12px "Space Mono", monospace';
  drawLeft(ctx, copy.filler.exploreFreely.toUpperCase(), PAD, PAD + 14);

  const arrows = ['↖', '↑', '↗', '←', '·', '→', '↙', '↓', '↘'];
  const grid = Math.min(tile.w - PAD * 2, tile.h - PAD * 2 - 24);
  const cell = grid / 3;
  const startX = (tile.w - grid) / 2;
  const startY = PAD + 26 + (tile.h - PAD * 2 - 26 - grid) / 2;

  ctx.font = '600 22px "Space Mono", monospace';
  arrows.forEach((symbol, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    ctx.fillStyle = index === 4 ? PALETTE.red : PALETTE.obsidian;
    ctx.fillText(symbol, startX + col * cell + cell * 0.35, startY + row * cell + cell * 0.6);
  });
}

export function createTileTextures(
  tile: WorldTile,
  catalog: Catalog,
  initialLocale: Locale
): TileTexturePair {
  const base = createCanvasSurface(tile.w, tile.h);
  const needsAlt =
    tile.kind === 'project' || tile.kind === 'caption' || tile.kind === 'creator';
  const alt = needsAlt ? createCanvasSurface(tile.w, tile.h) : undefined;

  const paintOne = (
    ctx: CanvasRenderingContext2D,
    locale: Locale,
    hoverState: boolean,
    openAmount: number
  ) => {
    ctx.clearRect(0, 0, tile.w, tile.h);
    switch (tile.kind) {
      case 'hero':
        paintHero(ctx, tile.w, tile.h, locale, openAmount);
        break;
      case 'overview':
        paintOverview(ctx, tile.w, tile.h, locale, catalog);
        break;
      case 'clock':
        paintClock(ctx, tile.w, tile.h, locale);
        break;
      case 'made-in-ve':
        paintMadeInVenezuela(ctx, tile.w, tile.h, locale);
        break;
      case 'fields-header':
        paintFieldsHeader(ctx, tile.w, tile.h, locale, catalog.categories.length);
        break;
      case 'category':
        paintCategoryCard(ctx, tile, locale, catalog);
        break;
      case 'project':
        paintProjectPoster(ctx, tile, locale, catalog, hoverState);
        break;
      case 'caption':
        paintCaptionStrip(ctx, tile, hoverState);
        break;
      case 'creators-header':
        paintCreatorsHeader(ctx, tile.w, tile.h, locale, catalog.creators.length);
        break;
      case 'creator':
        paintCreatorCard(ctx, tile, locale, hoverState);
        break;
      case 'archive':
        paintArchive(ctx, tile, locale);
        break;
      case 'contribute':
        paintContribute(ctx, tile.w, tile.h, locale);
        break;
      case 'filler':
        paintFiller(ctx, tile, locale);
        break;
    }
  };

  const redraw = (locale: Locale, openAmount = 0) => {
    paintOne(base.ctx, locale, false, openAmount);
    base.tex.needsUpdate = true;
    if (alt) {
      paintOne(alt.ctx, locale, true, openAmount);
      alt.tex.needsUpdate = true;
    }
  };

  redraw(initialLocale, 0);

  return {
    tex: base.tex,
    tex2: alt?.tex,
    redraw,
    dispose: () => {
      base.tex.dispose();
      alt?.tex.dispose();
    }
  };
}
