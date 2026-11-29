import gsap from 'gsap';
import * as THREE from 'three';
import type { Catalog, Locale } from '../types';
import { createTileTextures, type TileTexturePair } from './canvas-tiles';
import { FIELD_CONFIG, packWorld, type PackedWorld, type WorldTile } from './packer';
import { FRAGMENT_SHADER, VERTEX_SHADER } from './shaders';

export interface TelemetrySnapshot {
  speed: number;
  aimLabel: string | null;
  hoverLabel: string | null;
  hoverAction: string | null;
  cursorX: number;
  cursorY: number;
  usingKeyboard: boolean;
  projectIndex: number;
}

export interface EngineCallbacks {
  onSelectTile: (tile: WorldTile) => void;
  onTelemetry: (snapshot: TelemetrySnapshot) => void;
  onEmblemOpen: (amount: number) => void;
}

export interface SpatialEngine {
  setLocale: (locale: Locale) => void;
  flyToAnchor: (anchor: 'hero' | 'fields' | 'creators' | 'archive' | 'contribute') => void;
  flyNextProject: () => void;
  flyToTileId: (tileId: string) => void;
  openAimedTile: () => void;
  destroy: () => void;
}

interface TileInstance {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
}

interface TileRuntime {
  tile: WorldTile;
  textures: TileTexturePair;
  instances: TileInstance[];
  hover: number;
  reveal: number;
}

interface PointerSample {
  x: number;
  y: number;
  t: number;
}

const GOLDEN_ANGLE_RAD = (137.5 * Math.PI) / 180;

function tileDisplayName(tile: WorldTile, locale: Locale): string | null {
  if (tile.project) return tile.project.name;
  if (tile.creator) return tile.creator.name;
  if (tile.category) return tile.category.title[locale];
  if (tile.kind === 'archive') return locale === 'es' ? 'Archivo' : 'Archive';
  if (tile.kind === 'contribute') return locale === 'es' ? 'Contribuir' : 'Contribute';
  return null;
}

export function createSpatialEngine(
  container: HTMLElement,
  catalog: Catalog,
  initialLocale: Locale,
  reducedMotion: boolean,
  callbacks: EngineCallbacks
): SpatialEngine {
  const world: PackedWorld = packWorld(catalog);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setClearColor(0x0d0e12, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  const geometry = new THREE.PlaneGeometry(1, 1, FIELD_CONFIG.segments, FIELD_CONFIG.segments);
  const runtimes = new Map<string, TileRuntime>();
  let locale: Locale = initialLocale;

  const createInstanceForRuntime = (runtime: TileRuntime): TileInstance => {
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uOffset: { value: new THREE.Vector2(0, 0) },
        uSize: { value: new THREE.Vector2(runtime.tile.w, runtime.tile.h) },
        uView: { value: new THREE.Vector2(1, 1) },
        uBend: { value: 0 },
        uReveal: { value: runtime.reveal },
        uMap: { value: runtime.textures.tex },
        uMap2: { value: runtime.textures.tex2 ?? runtime.textures.tex },
        uAspect: { value: runtime.tile.w / runtime.tile.h },
        uRadius: { value: FIELD_CONFIG.radius },
        uShift: { value: new THREE.Vector2(0, 0) },
        uHover: { value: runtime.hover },
        uZoom: { value: runtime.tile.kind === 'project' ? 1 : 0 },
        uAlt: { value: runtime.textures.tex2 ? 1 : 0 }
      }
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    const instance: TileInstance = { mesh, material };
    runtime.instances.push(instance);
    return instance;
  };

  for (const tile of world.tiles) {
    const textures = createTileTextures(tile, catalog, locale);
    const runtime: TileRuntime = {
      tile,
      textures,
      instances: [],
      hover: 0,
      reveal: reducedMotion ? 1 : 0
    };
    createInstanceForRuntime(runtime);
    runtimes.set(tile.id, runtime);
  }

  let viewportW = Math.max(1, container.clientWidth || window.innerWidth);
  let viewportH = Math.max(1, container.clientHeight || window.innerHeight);

  const computeBaseZoom = () => {
    const refZoom = Math.max(FIELD_CONFIG.minZoom, Math.min(1.15, viewportW / FIELD_CONFIG.zoomRef));
    if (viewportW <= FIELD_CONFIG.heroFillBelow) {
      return (viewportW * FIELD_CONFIG.heroFill) / world.anchors.hero.w;
    }
    return refZoom;
  };

  let baseZoom = computeBaseZoom();
  const cam = {
    x: world.anchors.hero.cx,
    y: world.anchors.hero.cy,
    vx: 0,
    vy: 0
  };

  let smoothSpeed = 0;
  let lastInputAt = performance.now() / 1000;
  let flightTween: gsap.core.Tween | null = null;
  let flightPulse = 0;
  let hoveredTileId: string | null = null;
  let aimedTileId: string | null = null;
  let nextProjectCursor = 0;
  let activeProjectIndex = 0;
  let lastHeading = 0;
  let cursorX = viewportW / 2;
  let cursorY = viewportH / 2;
  let usingKeyboard = false;
  let pointerDown = false;
  let pointerMoved = false;
  let activePointerId = -1;
  let downClientX = 0;
  let downClientY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  const pointerSamples: PointerSample[] = [];
  const pressedKeys = new Set<string>();

  const resize = () => {
    viewportW = Math.max(1, container.clientWidth || window.innerWidth);
    viewportH = Math.max(1, container.clientHeight || window.innerHeight);
    baseZoom = computeBaseZoom();
    renderer.setSize(viewportW, viewportH, false);
  };
  resize();

  if (!reducedMotion) {
    const hero = world.anchors.hero;
    for (const runtime of runtimes.values()) {
      const dist = Math.hypot(runtime.tile.cx - hero.cx, runtime.tile.cy - hero.cy);
      const delay = 0.15 + dist / 2600;
      gsap.to(runtime, {
        reveal: 1,
        duration: 0.9,
        delay,
        ease: 'power2.out'
      });
    }
  }

  const cancelFlight = () => {
    if (flightTween) {
      flightTween.kill();
      flightTween = null;
    }
  };

  const screenToWorld = (clientX: number, clientY: number): { wx: number; wy: number } => {
    const rect = renderer.domElement.getBoundingClientRect();
    const sx = clientX - rect.left - rect.width / 2;
    const sy = clientY - rect.top - rect.height / 2;
    const dynamicZoom = baseZoom * (1 - Math.min(0.1, smoothSpeed * FIELD_CONFIG.speedZoom));
    return {
      wx: cam.x + sx / dynamicZoom,
      wy: cam.y + sy / dynamicZoom
    };
  };

  const hitTestWorld = (wx: number, wy: number): WorldTile | null => {
    const modX = ((wx % world.worldWidth) + world.worldWidth) % world.worldWidth;
    const modY = ((wy % world.worldHeight) + world.worldHeight) % world.worldHeight;
    for (const tile of world.tiles) {
      if (!tile.interactive) continue;
      if (modX >= tile.x && modX <= tile.x + tile.w && modY >= tile.y && modY <= tile.y + tile.h) {
        return tile;
      }
    }
    return null;
  };

  const nearestCopyCenter = (tile: WorldTile): { x: number; y: number } => {
    const kx = Math.round((cam.x - tile.cx) / world.worldWidth);
    const ky = Math.round((cam.y - tile.cy) / world.worldHeight);
    return {
      x: tile.cx + kx * world.worldWidth,
      y: tile.cy + ky * world.worldHeight
    };
  };

  const flyToPoint = (targetX: number, targetY: number, onComplete?: () => void) => {
    cancelFlight();
    cam.vx = 0;
    cam.vy = 0;
    lastInputAt = performance.now() / 1000;

    const dx = targetX - cam.x;
    const dy = targetY - cam.y;
    const dist = Math.hypot(dx, dy);
    const diag = Math.hypot(viewportW / baseZoom, viewportH / baseZoom);
    const duration = reducedMotion
      ? 0.01
      : Math.min(
          FIELD_CONFIG.flyMaxDuration,
          FIELD_CONFIG.flyDuration * Math.max(1, Math.sqrt(dist / Math.max(1, diag)))
        );

    flightPulse = 1;
    gsap.to(
      { value: 1 },
      {
        value: 0,
        duration,
        ease: 'power2.out',
        onUpdate() {
          flightPulse = this.targets()[0].value;
        }
      }
    );

    flightTween = gsap.to(cam, {
      x: targetX,
      y: targetY,
      duration,
      ease: 'power3.inOut',
      onComplete: () => {
        flightTween = null;
        onComplete?.();
      }
    });
  };

  const pulseTileHighlight = (tileId: string) => {
    const runtime = runtimes.get(tileId);
    if (!runtime) return;
    gsap.fromTo(
      runtime,
      { hover: 1 },
      { hover: 0, duration: 1.8, ease: 'power2.out' }
    );
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    cancelFlight();
    pointerDown = true;
    pointerMoved = false;
    usingKeyboard = false;
    activePointerId = event.pointerId;
    downClientX = event.clientX;
    downClientY = event.clientY;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    cursorX = event.clientX;
    cursorY = event.clientY;
    pointerSamples.length = 0;
    pointerSamples.push({ x: event.clientX, y: event.clientY, t: performance.now() });
    cam.vx = 0;
    cam.vy = 0;
    lastInputAt = performance.now() / 1000;
  };

  const onPointerMove = (event: PointerEvent) => {
    cursorX = event.clientX;
    cursorY = event.clientY;
    usingKeyboard = false;

    if (pointerDown && event.pointerId === activePointerId) {
      const totalDist = Math.hypot(event.clientX - downClientX, event.clientY - downClientY);
      if (totalDist > 8) pointerMoved = true;
      const dx = event.clientX - lastPointerX;
      const dy = event.clientY - lastPointerY;
      const dynamicZoom = baseZoom * (1 - Math.min(0.1, smoothSpeed * FIELD_CONFIG.speedZoom));
      cam.x -= dx / dynamicZoom;
      cam.y -= dy / dynamicZoom;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      lastInputAt = performance.now() / 1000;

      const now = performance.now();
      pointerSamples.push({ x: event.clientX, y: event.clientY, t: now });
      while (pointerSamples.length > 2 && now - pointerSamples[0].t > FIELD_CONFIG.flingWindow) {
        pointerSamples.shift();
      }
      return;
    }

    if (event.pointerType === 'mouse') {
      const { wx, wy } = screenToWorld(event.clientX, event.clientY);
      const hit = hitTestWorld(wx, wy);
      const nextId = hit?.id ?? null;
      if (nextId !== hoveredTileId) {
        hoveredTileId = nextId;
      }
      renderer.domElement.style.cursor = nextId ? 'pointer' : 'grab';
    }
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!pointerDown || event.pointerId !== activePointerId) return;
    pointerDown = false;
    activePointerId = -1;

    if (!pointerMoved) {
      const { wx, wy } = screenToWorld(event.clientX, event.clientY);
      const hit = hitTestWorld(wx, wy);
      if (hit) {
        window.setTimeout(() => {
          callbacks.onSelectTile(hit);
        }, 0);
      }
      return;
    }

    if (pointerSamples.length >= 2) {
      const first = pointerSamples[0];
      const last = pointerSamples[pointerSamples.length - 1];
      const dtSec = Math.max(0.016, (last.t - first.t) / 1000);
      const dynamicZoom = baseZoom * (1 - Math.min(0.1, smoothSpeed * FIELD_CONFIG.speedZoom));
      cam.vx = -(last.x - first.x) / dtSec / dynamicZoom;
      cam.vy = -(last.y - first.y) / dtSec / dynamicZoom;
    }
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    cancelFlight();
    lastInputAt = performance.now() / 1000;
    const dynamicZoom = baseZoom * (1 - Math.min(0.1, smoothSpeed * FIELD_CONFIG.speedZoom));
    cam.vx += (event.deltaX * FIELD_CONFIG.wheel) / dynamicZoom;
    cam.vy += (event.deltaY * FIELD_CONFIG.wheel) / dynamicZoom;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    if (
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight'
    ) {
      cancelFlight();
      usingKeyboard = true;
      pressedKeys.add(event.key);
      lastInputAt = performance.now() / 1000;
    }
  };

  const onKeyUp = (event: KeyboardEvent) => {
    pressedKeys.delete(event.key);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resize);

  let lastClockMinute = -1;
  const clockInterval = window.setInterval(() => {
    const minute = new Date().getMinutes();
    if (minute !== lastClockMinute) {
      lastClockMinute = minute;
      const clockRuntime = runtimes.get('clock');
      clockRuntime?.textures.redraw(locale, 0);
    }
  }, 5000);

  gsap.ticker.lagSmoothing(0);
  let lastTickTime = performance.now() / 1000;
  let lastTelemetryTime = 0;

  const tick = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - lastTickTime));
    lastTickTime = now;

    if (!pointerDown && !flightTween) {
      let kx = 0;
      let ky = 0;
      if (pressedKeys.has('ArrowLeft')) kx -= 1;
      if (pressedKeys.has('ArrowRight')) kx += 1;
      if (pressedKeys.has('ArrowUp')) ky -= 1;
      if (pressedKeys.has('ArrowDown')) ky += 1;

      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        cam.vx = (kx / len) * FIELD_CONFIG.keySpeed;
        cam.vy = (ky / len) * FIELD_CONFIG.keySpeed;
      } else {
        const decay = Math.pow(FIELD_CONFIG.friction, dt * 60);
        cam.vx *= decay;
        cam.vy *= decay;
        if (Math.hypot(cam.vx, cam.vy) < 4) {
          cam.vx = 0;
          cam.vy = 0;
        }
        if (!reducedMotion && now - lastInputAt > FIELD_CONFIG.idleDelay) {
          cam.x += FIELD_CONFIG.drift * 0.72 * dt;
          cam.y += FIELD_CONFIG.drift * 0.42 * dt;
        }
      }

      cam.x += cam.vx * dt;
      cam.y += cam.vy * dt;
    }

    const screenDiag = Math.max(1, Math.hypot(viewportW / baseZoom, viewportH / baseZoom));
    const instantSpeed = Math.hypot(cam.vx, cam.vy) / screenDiag;
    const alpha = 1 - Math.exp(-dt / FIELD_CONFIG.speedTau);
    smoothSpeed += (instantSpeed - smoothSpeed) * alpha;

    const emblemOpen = Math.min(1, Math.max(flightPulse, smoothSpeed * 0.65));
    callbacks.onEmblemOpen(emblemOpen);

    const dynamicZoom = reducedMotion
      ? baseZoom
      : baseZoom * (1 - Math.min(0.1, smoothSpeed * FIELD_CONFIG.speedZoom));
    const halfViewW = viewportW / (2 * dynamicZoom);
    const halfViewH = viewportH / (2 * dynamicZoom);
    const bendValue = reducedMotion
      ? 0
      : Math.min(FIELD_CONFIG.maxBend, smoothSpeed * FIELD_CONFIG.bend);
    const shiftMag = reducedMotion
      ? 0
      : Math.min(FIELD_CONFIG.maxShift, smoothSpeed * FIELD_CONFIG.rgbShift);
    const velLen = Math.hypot(cam.vx, cam.vy);
    const shiftX = velLen > 1 ? (cam.vx / velLen) * shiftMag : 0;
    const shiftY = velLen > 1 ? (cam.vy / velLen) * shiftMag : 0;

    const boundMult = 1 / Math.max(0.5, 1 - 2 * FIELD_CONFIG.maxBend);
    const keepHalfW = halfViewW * boundMult * (1 + FIELD_CONFIG.cullMargin) + 900;
    const keepHalfH = halfViewH * boundMult * (1 + FIELD_CONFIG.cullMargin) + 600;

    const aimed = hitTestWorld(cam.x, cam.y);
    aimedTileId = aimed?.id ?? null;

    for (const runtime of runtimes.values()) {
      const tile = runtime.tile;
      const isHovered =
        hoveredTileId === tile.id ||
        (tile.pairedWith !== undefined && hoveredTileId === tile.pairedWith);
      const targetHover = isHovered ? 1 : 0;
      runtime.hover += (targetHover - runtime.hover) * Math.min(1, dt * 10);

      const minKx = Math.floor((cam.x - keepHalfW - tile.cx) / world.worldWidth);
      const maxKx = Math.ceil((cam.x + keepHalfW - tile.cx) / world.worldWidth);
      const minKy = Math.floor((cam.y - keepHalfH - tile.cy) / world.worldHeight);
      const maxKy = Math.ceil((cam.y + keepHalfH - tile.cy) / world.worldHeight);

      let used = 0;
      for (let kx = minKx; kx <= maxKx; kx += 1) {
        const ox = tile.cx + kx * world.worldWidth - cam.x;
        if (Math.abs(ox) > keepHalfW) continue;
        for (let ky = minKy; ky <= maxKy; ky += 1) {
          const oy = tile.cy + ky * world.worldHeight - cam.y;
          if (Math.abs(oy) > keepHalfH) continue;
          const instance = runtime.instances[used] ?? createInstanceForRuntime(runtime);
          instance.material.uniforms.uView.value.set(halfViewW, halfViewH);
          instance.material.uniforms.uBend.value = bendValue;
          instance.material.uniforms.uReveal.value = runtime.reveal;
          instance.material.uniforms.uHover.value = runtime.hover;
          instance.material.uniforms.uShift.value.set(shiftX, shiftY);
          instance.material.uniforms.uOffset.value.set(ox, oy);
          instance.mesh.visible = true;
          used += 1;
        }
      }
      for (let i = used; i < runtime.instances.length; i += 1) {
        runtime.instances[i].mesh.visible = false;
      }
    }

    renderer.render(scene, camera);

    if (now - lastTelemetryTime > 0.016) {
      lastTelemetryTime = now;
      const hoveredTile = hoveredTileId ? runtimes.get(hoveredTileId)?.tile : undefined;
      const aimedTile = aimedTileId ? runtimes.get(aimedTileId)?.tile : undefined;
      if (hoveredTile?.projectIndex !== undefined) {
        activeProjectIndex = hoveredTile.projectIndex;
      } else if (aimedTile?.projectIndex !== undefined) {
        activeProjectIndex = aimedTile.projectIndex;
      }
      callbacks.onTelemetry({
        speed: smoothSpeed,
        aimLabel: aimedTile ? tileDisplayName(aimedTile, locale) : null,
        hoverLabel: hoveredTile ? tileDisplayName(hoveredTile, locale) : null,
        hoverAction: hoveredTile ? (locale === 'es' ? 'ABRIR' : 'OPEN') : null,
        cursorX,
        cursorY,
        usingKeyboard,
        projectIndex: activeProjectIndex
      });
    }
  };

  gsap.ticker.add(tick);

  return {
    setLocale: (nextLocale: Locale) => {
      locale = nextLocale;
      for (const runtime of runtimes.values()) {
        runtime.textures.redraw(locale, 0);
      }
    },
    flyToAnchor: (anchor) => {
      const tile = world.anchors[anchor];
      if (!tile) return;
      const copy = nearestCopyCenter(tile);
      flyToPoint(copy.x, copy.y);
    },
    flyNextProject: () => {
      if (world.projectTiles.length === 0) return;
      const tile = world.projectTiles[nextProjectCursor % world.projectTiles.length];
      activeProjectIndex = tile.projectIndex ?? nextProjectCursor % world.projectTiles.length;
      nextProjectCursor = (nextProjectCursor + 1) % world.projectTiles.length;

      const diag = Math.hypot(viewportW / baseZoom, viewportH / baseZoom);
      const minDist = diag * FIELD_CONFIG.projectMinDist;
      const maxDist = diag * FIELD_CONFIG.projectMaxDist;
      const desiredHeading = lastHeading + GOLDEN_ANGLE_RAD;

      let best = nearestCopyCenter(tile);
      let bestScore = Infinity;

      for (let kx = -2; kx <= 2; kx += 1) {
        for (let ky = -2; ky <= 2; ky += 1) {
          const cx = tile.cx + kx * world.worldWidth;
          const cy = tile.cy + ky * world.worldHeight;
          const dist = Math.hypot(cx - cam.x, cy - cam.y);
          if (dist < minDist || dist > maxDist) continue;
          const heading = Math.atan2(cy - cam.y, cx - cam.x);
          const diff = Math.abs(Math.atan2(Math.sin(heading - desiredHeading), Math.cos(heading - desiredHeading)));
          if (diff < bestScore) {
            bestScore = diff;
            best = { x: cx, y: cy };
          }
        }
      }

      lastHeading = Math.atan2(best.y - cam.y, best.x - cam.x);
      flyToPoint(best.x, best.y, () => pulseTileHighlight(tile.id));
    },
    flyToTileId: (tileId: string) => {
      const runtime = runtimes.get(tileId);
      if (!runtime) return;
      if (runtime.tile.projectIndex !== undefined) {
        activeProjectIndex = runtime.tile.projectIndex;
      }
      const copy = nearestCopyCenter(runtime.tile);
      flyToPoint(copy.x, copy.y, () => pulseTileHighlight(tileId));
    },
    openAimedTile: () => {
      if (!aimedTileId) return;
      const runtime = runtimes.get(aimedTileId);
      if (!runtime) return;
      callbacks.onSelectTile(runtime.tile);
    },
    destroy: () => {
      gsap.ticker.remove(tick);
      cancelFlight();
      window.clearInterval(clockInterval);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', resize);

      for (const runtime of runtimes.values()) {
        runtime.textures.dispose();
        for (const instance of runtime.instances) {
          instance.material.dispose();
          scene.remove(instance.mesh);
        }
      }
      geometry.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
