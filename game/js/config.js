// Starlight Surveyor — config.js
// Every tuning number and every named place in the Kestrel Reach lives here,
// so the balance and the fiction can be read in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const WORLD_W = 3600;
export const WORLD_H = 2400;

export const SEED_DEFAULT = 1;

// Ship tuning: thrust is a decision because fuel is scarce.
export const SHIP = {
  radius: 14,
  thrust: 260,          // px/s^2 while a thrust key is held
  drag: 0.55,           // per-second velocity damping (drift never fully stops)
  maxSpeed: 340,
  fuelMax: 100,
  fuelBurn: 5.5,        // per second of thrust
  fuelScoopRate: 22,    // per second while scooping at Zephyria
  refuelRate: 30,       // per second docked at Port Haven
  hullMax: 100,
  asteroidHit: 14,
  heatDps: 9,           // hull lost per second inside the star's burn ring
  scanRange: 640,
  surveyRange: 110,
  surveySeconds: 2.0,
};

export const STAR = { x: 1800, y: 1200, radius: 110, gravity: 52000, burnRadius: 210 };
export const STATION = { x: 640, y: 520, name: 'Port Haven', radius: 46, dockRange: 150 };

// The seven survey targets. Each is a place with its own look, resource profile
// and hazard — the map rewards going further out.
export const PLANETS = [
  { id: 'verdania',  name: 'Verdania',  x: 1080, y: 760,  radius: 52, color: '#3fae6a', dark: '#1d5c36', ore: 14, data: 6,  relic: 0, blurb: 'Jungle world. Rich ore veins under the canopy.', hazard: 'None' },
  { id: 'cinder',    name: 'Cinder',    x: 1450, y: 1650, radius: 44, color: '#e05a2b', dark: '#7a2a10', ore: 10, data: 8,  relic: 0, blurb: 'Volcanic world. Lava flows hide survey caches.', hazard: 'Heat flares' },
  { id: 'frostmere', name: 'Frostmere', x: 2350, y: 700,  radius: 48, color: '#8fd4f2', dark: '#2c6d8f', ore: 8,  data: 12, relic: 0, blurb: 'Ice world. Ancient signals frozen in the glaciers.', hazard: 'Ice storms' },
  { id: 'aurelia',   name: 'Aurelia',   x: 2620, y: 1560, radius: 56, color: '#e8b64a', dark: '#8a6420', ore: 16, data: 4,  relic: 0, blurb: 'Desert world. Dunes bury whole survey stations.', hazard: 'Dust storms' },
  { id: 'tidemother',name: 'Tidemother',x: 2950, y: 1050, radius: 60, color: '#2f7fd0', dark: '#173f6e', ore: 6,  data: 14, relic: 0, blurb: 'Ocean world. Tidal archives sing under the waves.', hazard: 'High tides' },
  { id: 'hollow',    name: 'Hollow',    x: 3200, y: 1900, radius: 40, color: '#9a7bd6', dark: '#4a2f7d', ore: 4,  data: 16, relic: 0, blurb: 'Hollow world. Something old hums in its core.', hazard: 'Gravity echoes' },
  { id: 'zephyria',  name: 'Zephyria',  x: 3050, y: 380,  radius: 84, color: '#d98ac0', dark: '#7d3a68', ore: 2,  data: 10, relic: 0, blurb: 'Gas giant. Scoop fuel from its upper clouds.', hazard: 'Storm bands', fuelScoop: true },
];

// Derelict sites: the three relics. Surveying one recovers a Relic.
export const RELIC_SITES = [
  { id: 'relic-1', name: 'Derelict Ark',   x: 900,  y: 1900, radius: 26 },
  { id: 'relic-2', name: 'Silent Beacon',  x: 2050, y: 2050, radius: 26 },
  { id: 'relic-3', name: 'Lost Surveyor',  x: 3350, y: 900,  radius: 26 },
];

export const ASTEROID_BELT = { cx: STAR.x, cy: STAR.y, inner: 480, outer: 720, count: 90 };
export const WIN_PLANETS = 7;
export const WIN_RELICS = 3;
export const FUEL_WARNING = 25;
export const OUT_OF_FUEL_GRACE = 6; // seconds adrift before the mission ends
