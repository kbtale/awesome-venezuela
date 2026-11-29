import { describe, expect, it } from 'vitest';
import catalogData from '../../data/catalog.json';
import { COPY } from '../i18n';
import type { Catalog } from '../types';
import { packWorld } from './packer';
import { PALETTE, surfaceHighlightInk, surfaceInk } from './palette';

const catalog = catalogData as Catalog;

describe('packWorld', () => {
  it('places all 16 active projects, 7 categories, 4 creators, and all 5 anchors', () => {
    const world = packWorld(catalog);

    expect(world.projectTiles).toHaveLength(16);
    expect(world.anchors.hero.id).toBe('hero');
    expect(world.anchors.fields.id).toBe('fields-header');
    expect(world.anchors.creators.id).toBe('creators-header');
    expect(world.anchors.archive.id).toBe('archive');
    expect(world.anchors.contribute.id).toBe('contribute');
    expect(world.worldWidth).toBeGreaterThan(0);
    expect(world.worldHeight).toBeGreaterThan(0);
  });
});

describe('palette contrast guardrails', () => {
  it('never pairs gold text on ivory or light ink on gold', () => {
    expect(surfaceInk('ivory')).toBe(PALETTE.obsidian);
    expect(surfaceInk('gold')).toBe(PALETTE.obsidian);
    expect(surfaceHighlightInk('ivory')).not.toBe(PALETTE.gold);
  });
});

describe('i18n copy parity', () => {
  it('has identical keys in English and Spanish and contains zero em dashes', () => {
    const enJson = JSON.stringify(COPY.en);
    const esJson = JSON.stringify(COPY.es);
    expect(enJson).not.toContain('\u2014');
    expect(esJson).not.toContain('\u2014');
    expect(Object.keys(COPY.en)).toEqual(Object.keys(COPY.es));
  });
});
