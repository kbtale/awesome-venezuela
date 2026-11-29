import type { Catalog, CatalogCategory, CatalogCreator, CatalogLegacy, CatalogProject } from '../types';

export const FIELD_CONFIG = {
  colWidth: 420,
  gap: 36,
  columns: 7,
  zoomRef: 1840,
  minZoom: 0.44,
  heroFill: 0.78,
  heroFillBelow: 700,
  friction: 0.925,
  wheel: 7,
  keySpeed: 1500,
  drift: 22,
  idleDelay: 1.8,
  bend: 0.11,
  maxBend: 0.2,
  speedTau: 0.12,
  flingWindow: 80,
  rgbShift: 0.006,
  maxShift: 0.014,
  speedZoom: 0.045,
  radius: 10,
  segments: 20,
  flyDuration: 1.5,
  flyMaxDuration: 2.4,
  projectMinDist: 0.6,
  projectMaxDist: 1.2,
  projectTurnDeg: 60,
  cullMargin: 0.25
} as const;

export type TileKind =
  | 'hero'
  | 'overview'
  | 'clock'
  | 'made-in-ve'
  | 'fields-header'
  | 'category'
  | 'project'
  | 'caption'
  | 'creators-header'
  | 'creator'
  | 'archive'
  | 'contribute'
  | 'filler';

export interface WorldTile {
  id: string;
  kind: TileKind;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  interactive: boolean;
  anchor?: 'hero' | 'fields' | 'creators' | 'archive' | 'contribute';
  project?: CatalogProject;
  projectIndex?: number;
  category?: CatalogCategory;
  categoryIndex?: number;
  creator?: CatalogCreator;
  creatorIndex?: number;
  legacy?: CatalogLegacy[];
  fillerVariant?: number;
  pairedWith?: string;
}

export interface PackedWorld {
  tiles: WorldTile[];
  worldWidth: number;
  worldHeight: number;
  anchors: Record<'hero' | 'fields' | 'creators' | 'archive' | 'contribute', WorldTile>;
  projectTiles: WorldTile[];
}

const SPOTLIGHT_ORDER = [
  'mostro',
  'boomingmusic',
  'lnp2pbot',
  'tatsu',
  'appjail',
  'nodepp',
  'anylinux-appimages',
  'venezuela-juega',
  'usaprais',
  'microcoreos',
  'chitty-bcv-api',
  'remix-auth-auth0',
  'user-auditable-for-laravel',
  'rif-php',
  'osint-d2',
  'latinchain-platform'
];

const FEATURED_SLUGS = new Set(SPOTLIGHT_ORDER.slice(0, 8));

export function rankProjects(projects: CatalogProject[]): Array<{
  project: CatalogProject;
  index: number;
  wide: boolean;
}> {
  const hasStars = projects.some((item) => typeof item.github?.stars === 'number');
  const ranked = projects.map((project, index) => ({
    project,
    index,
    spotlightRank: SPOTLIGHT_ORDER.indexOf(project.slug),
    stars: project.github?.stars ?? -1
  }));

  ranked.sort((a, b) => {
    if (hasStars && a.stars !== b.stars) {
      return b.stars - a.stars;
    }
    const aRank = a.spotlightRank === -1 ? 999 : a.spotlightRank;
    const bRank = b.spotlightRank === -1 ? 999 : b.spotlightRank;
    if (aRank !== bRank) return aRank - bRank;
    return a.index - b.index;
  });

  return ranked.map((entry, rankIndex) => ({
    project: entry.project,
    index: rankIndex,
    wide: hasStars ? rankIndex < 8 : FEATURED_SLUGS.has(entry.project.slug)
  }));
}

const COL_PITCH = FIELD_CONFIG.colWidth + FIELD_CONFIG.gap;
const TWO_COL_WIDTH = FIELD_CONFIG.colWidth * 2 + FIELD_CONFIG.gap;
const CAPTION_HEIGHT = 58;
const CAPTION_GAP = 6;
const MIN_HOLE_HEIGHT = 140;

interface Hole {
  col: number;
  y: number;
  h: number;
}

function makeTile(
  base: Omit<WorldTile, 'cx' | 'cy'>
): WorldTile {
  return {
    ...base,
    cx: base.x + base.w / 2,
    cy: base.y + base.h / 2
  };
}

function findShortestCol(heights: number[]): number {
  let best = 0;
  for (let col = 1; col < heights.length; col += 1) {
    if (heights[col] < heights[best]) best = col;
  }
  return best;
}

function findShortestPair(heights: number[]): number {
  let best = 0;
  let bestHeight = Infinity;
  for (let col = 0; col < heights.length - 1; col += 1) {
    const pairHeight = Math.max(heights[col], heights[col + 1]);
    if (pairHeight < bestHeight) {
      bestHeight = pairHeight;
      best = col;
    }
  }
  return best;
}

export function packWorld(catalog: Catalog): PackedWorld {
  const heights = new Array<number>(FIELD_CONFIG.columns).fill(0);
  const tiles: WorldTile[] = [];
  const holes: Hole[] = [];
  const projectTiles: WorldTile[] = [];

  const placeSingle = (col: number, h: number): { x: number; y: number } => {
    const x = col * COL_PITCH;
    const y = heights[col];
    heights[col] = y + h + FIELD_CONFIG.gap;
    return { x, y };
  };

  const placeDouble = (col: number, h: number): { x: number; y: number } => {
    const y = Math.max(heights[col], heights[col + 1]);
    if (y - heights[col] >= MIN_HOLE_HEIGHT + FIELD_CONFIG.gap) {
      holes.push({ col, y: heights[col], h: y - heights[col] - FIELD_CONFIG.gap });
    }
    if (y - heights[col + 1] >= MIN_HOLE_HEIGHT + FIELD_CONFIG.gap) {
      holes.push({
        col: col + 1,
        y: heights[col + 1],
        h: y - heights[col + 1] - FIELD_CONFIG.gap
      });
    }
    const x = col * COL_PITCH;
    heights[col] = y + h + FIELD_CONFIG.gap;
    heights[col + 1] = y + h + FIELD_CONFIG.gap;
    return { x, y };
  };

  const placeProject = (
    project: CatalogProject,
    projectIndex: number,
    col: number,
    wide: boolean
  ): void => {
    const posterH = wide ? 493 : projectIndex % 2 === 0 ? 440 : 340;
    const totalH = posterH + CAPTION_GAP + CAPTION_HEIGHT;
    const pos = wide ? placeDouble(col, totalH) : placeSingle(col, totalH);
    const w = wide ? TWO_COL_WIDTH : FIELD_CONFIG.colWidth;
    const posterId = `project:${project.slug}`;
    const captionId = `caption:${project.slug}`;

    const posterTile = makeTile({
      id: posterId,
      kind: 'project',
      x: pos.x,
      y: pos.y,
      w,
      h: posterH,
      interactive: true,
      project,
      projectIndex,
      pairedWith: captionId
    });
    const captionTile = makeTile({
      id: captionId,
      kind: 'caption',
      x: pos.x,
      y: pos.y + posterH + CAPTION_GAP,
      w,
      h: CAPTION_HEIGHT,
      interactive: true,
      project,
      projectIndex,
      pairedWith: posterId
    });

    tiles.push(posterTile, captionTile);
    projectTiles.push(posterTile);
  };

  const heroPos = placeDouble(0, 600);
  const heroTile = makeTile({
    id: 'hero',
    kind: 'hero',
    x: heroPos.x,
    y: heroPos.y,
    w: TWO_COL_WIDTH,
    h: 600,
    interactive: false,
    anchor: 'hero'
  });
  tiles.push(heroTile);

  const overviewPos = placeSingle(2, 557);
  tiles.push(
    makeTile({
      id: 'overview',
      kind: 'overview',
      x: overviewPos.x,
      y: overviewPos.y,
      w: FIELD_CONFIG.colWidth,
      h: 557,
      interactive: false
    })
  );

  const orderedProjects = rankProjects(catalog.projects);

  const placedSlugs = new Set<string>();
  const pinnedBelowHero = orderedProjects[0];
  if (pinnedBelowHero) {
    placeProject(pinnedBelowHero.project, pinnedBelowHero.index, 0, true);
    placedSlugs.add(pinnedBelowHero.project.slug);
  }

  const pinnedRightOfHero = orderedProjects[1];
  if (pinnedRightOfHero) {
    placeProject(pinnedRightOfHero.project, pinnedRightOfHero.index, 3, true);
    placedSlugs.add(pinnedRightOfHero.project.slug);
  }

  const clockPos = placeSingle(5, 230);
  tiles.push(
    makeTile({
      id: 'clock',
      kind: 'clock',
      x: clockPos.x,
      y: clockPos.y,
      w: FIELD_CONFIG.colWidth,
      h: 230,
      interactive: false
    })
  );

  const madePos = placeSingle(5, 290);
  tiles.push(
    makeTile({
      id: 'made-in-ve',
      kind: 'made-in-ve',
      x: madePos.x,
      y: madePos.y,
      w: FIELD_CONFIG.colWidth,
      h: 290,
      interactive: false
    })
  );

  const pinnedLeftWrap = orderedProjects[2];
  if (pinnedLeftWrap) {
    placeProject(pinnedLeftWrap.project, pinnedLeftWrap.index, 6, false);
    placedSlugs.add(pinnedLeftWrap.project.slug);
  }

  const pinnedBelowOverview = orderedProjects[3];
  if (pinnedBelowOverview) {
    placeProject(pinnedBelowOverview.project, pinnedBelowOverview.index, 2, false);
    placedSlugs.add(pinnedBelowOverview.project.slug);
  }

  const fieldsCol = findShortestCol(heights);
  const fieldsHeaderPos = placeSingle(fieldsCol, 240);
  const fieldsAnchor = makeTile({
    id: 'fields-header',
    kind: 'fields-header',
    x: fieldsHeaderPos.x,
    y: fieldsHeaderPos.y,
    w: FIELD_CONFIG.colWidth,
    h: 240,
    interactive: false,
    anchor: 'fields'
  });
  tiles.push(fieldsAnchor);

  catalog.categories.forEach((category, categoryIndex) => {
    const col = findShortestCol(heights);
    const cardH = Math.max(230, 148 + category.projectSlugs.length * 30);
    const pos = placeSingle(col, cardH);
    tiles.push(
      makeTile({
        id: `category:${category.id}`,
        kind: 'category',
        x: pos.x,
        y: pos.y,
        w: FIELD_CONFIG.colWidth,
        h: cardH,
        interactive: true,
        category,
        categoryIndex
      })
    );
  });

  const creatorsCol = findShortestCol(heights);
  const creatorsHeaderPos = placeSingle(creatorsCol, 260);
  const creatorsAnchor = makeTile({
    id: 'creators-header',
    kind: 'creators-header',
    x: creatorsHeaderPos.x,
    y: creatorsHeaderPos.y,
    w: FIELD_CONFIG.colWidth,
    h: 260,
    interactive: false,
    anchor: 'creators'
  });
  tiles.push(creatorsAnchor);

  catalog.creators.forEach((creator, creatorIndex) => {
    const col = findShortestCol(heights);
    const pos = placeSingle(col, 280);
    tiles.push(
      makeTile({
        id: `creator:${creator.slug}`,
        kind: 'creator',
        x: pos.x,
        y: pos.y,
        w: FIELD_CONFIG.colWidth,
        h: 280,
        interactive: true,
        creator,
        creatorIndex
      })
    );
  });

  const archiveCol = findShortestCol(heights);
  const archivePos = placeSingle(archiveCol, 460);
  const archiveAnchor = makeTile({
    id: 'archive',
    kind: 'archive',
    x: archivePos.x,
    y: archivePos.y,
    w: FIELD_CONFIG.colWidth,
    h: 460,
    interactive: true,
    anchor: 'archive',
    legacy: catalog.legacy
  });
  tiles.push(archiveAnchor);

  for (const entry of orderedProjects) {
    if (placedSlugs.has(entry.project.slug)) continue;
    if (entry.wide) {
      const col = findShortestPair(heights);
      placeProject(entry.project, entry.index, col, true);
    } else {
      const col = findShortestCol(heights);
      placeProject(entry.project, entry.index, col, false);
    }
    placedSlugs.add(entry.project.slug);
  }

  const contributeCol = findShortestPair(heights);
  const contributePos = placeDouble(contributeCol, 440);
  const contributeAnchor = makeTile({
    id: 'contribute',
    kind: 'contribute',
    x: contributePos.x,
    y: contributePos.y,
    w: TWO_COL_WIDTH,
    h: 440,
    interactive: true,
    anchor: 'contribute'
  });
  tiles.push(contributeAnchor);

  const worldHeight = Math.max(...heights);
  const worldWidth = FIELD_CONFIG.columns * COL_PITCH;

  for (let col = 0; col < FIELD_CONFIG.columns; col += 1) {
    const remaining = worldHeight - heights[col] - FIELD_CONFIG.gap;
    if (remaining >= MIN_HOLE_HEIGHT) {
      holes.push({ col, y: heights[col], h: remaining });
    }
  }

  holes.forEach((hole, index) => {
    tiles.push(
      makeTile({
        id: `filler:${index}`,
        kind: 'filler',
        x: hole.col * COL_PITCH,
        y: hole.y,
        w: FIELD_CONFIG.colWidth,
        h: hole.h,
        interactive: false,
        fillerVariant: index % 5
      })
    );
  });

  return {
    tiles,
    worldWidth,
    worldHeight,
    anchors: {
      hero: heroTile,
      fields: fieldsAnchor,
      creators: creatorsAnchor,
      archive: archiveAnchor,
      contribute: contributeAnchor
    },
    projectTiles
  };
}
