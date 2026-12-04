// Starlight Surveyor — world.js
// Builds the Kestrel Reach from a seed: the starfield, the asteroid belt and
// the nebula clouds. Planets, the station and relic sites are fixed by config
// so the map is a place you learn, not a lottery.

import { ASTEROID_BELT, PLANETS, RELIC_SITES, STAR, STATION, WORLD_H, WORLD_W } from './config.js';
import { makeRng, range } from './random.js';

export function buildWorld(seed) {
  const rng = makeRng(seed);

  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      r: range(rng, 0.6, 2.2),
      tw: range(rng, 0, Math.PI * 2),
      warm: rng() < 0.22,
    });
  }

  const nebulae = [];
  const nebulaColors = ['#1d3a6e', '#4a2358', '#123f3a', '#5a2a1e'];
  for (let i = 0; i < 14; i++) {
    nebulae.push({
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      r: range(rng, 180, 420),
      color: nebulaColors[i % nebulaColors.length],
    });
  }

  const asteroids = [];
  for (let i = 0; i < ASTEROID_BELT.count; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = range(rng, ASTEROID_BELT.inner, ASTEROID_BELT.outer);
    asteroids.push({
      x: ASTEROID_BELT.cx + Math.cos(angle) * dist,
      y: ASTEROID_BELT.cy + Math.sin(angle) * dist,
      r: range(rng, 7, 18),
      angle: rng() * Math.PI * 2,
      spin: range(rng, -0.6, 0.6),
      vx: -Math.sin(angle) * range(rng, 6, 16),
      vy: Math.cos(angle) * range(rng, 6, 16),
    });
  }

  const planets = PLANETS.map((p) => ({
    ...p,
    scanned: false,
    surveyed: false,
    orbitAngle: rng() * Math.PI * 2,
    moons: p.id === 'zephyria' ? 2 : rng() < 0.5 ? 1 : 0,
  }));

  const relics = RELIC_SITES.map((s) => ({ ...s, surveyed: false, scanned: false }));

  return {
    seed,
    stars,
    nebulae,
    asteroids,
    planets,
    relics,
    star: { ...STAR },
    station: { ...STATION },
    elapsed: 0,
    stormTimer: 26,       // seconds until the next solar storm
    stormActive: false,
    stormLeft: 0,
  };
}

export function nearestPlanet(world, x, y) {
  let best = null;
  let bd = Infinity;
  for (const p of world.planets) {
    const d = Math.hypot(p.x - x, p.y - y) - p.radius;
    if (d < bd) { bd = d; best = p; }
  }
  return { planet: best, distance: bd };
}

export function nearestRelicSite(world, x, y) {
  let best = null;
  let bd = Infinity;
  for (const s of world.relics) {
    const d = Math.hypot(s.x - x, s.y - y) - s.radius;
    if (d < bd) { bd = d; best = s; }
  }
  return { site: best, distance: bd };
}

export function planetsSurveyed(world) {
  return world.planets.filter((p) => p.surveyed).length;
}

export function relicsFound(world) {
  return world.relics.filter((s) => s.surveyed).length;
}
