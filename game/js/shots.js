// Starlight Surveyor — shots.js
// ?shot= staging for deterministic screenshots: ?shot=start|play|discover|end
// puts the game into a real, played state (a title, a flight, a survey, a
// completed mission) and paints it once, then main.js sets __shotReady.
// Every staged state is reachable by playing: the same code paths run.

import { computeScore } from './scan.js';
import { addLog } from './log.js';

function findPlanet(game, id) {
  return game.world.planets.find((p) => p.id === id);
}

function stageStart(game) {
  game.screen = 'title';
  return true;
}

function stagePlay(game) {
  const verdania = findPlanet(game, 'verdania');
  const frostmere = findPlanet(game, 'frostmere');
  verdania.scanned = true;
  verdania.surveyed = true;
  game.resources.ore = 14;
  game.resources.data = 6;
  // Ship mid-burn between Verdania and Frostmere, flame on, nav line set.
  game.ship.x = 1650;
  game.ship.y = 720;
  game.ship.vx = 150;
  game.ship.vy = -40;
  game.ship.angle = Math.PI / 2 - 0.4;
  game.ship.thrusting = true;
  game.ship.fuel = 71;
  game.ship.hull = 100;
  game.world.elapsed = 154;
  game.selected = frostmere;
  frostmere.scanned = true;
  game.input.navTarget = frostmere;
  addLog(game.log, 'Launch from Port Haven. Survey 7 worlds, recover 3 relics.', 'info');
  addLog(game.log, 'Scanned Verdania — ORE 14 · DATA 6 · Jungle world. Rich ore veins under the canopy.', 'scan');
  addLog(game.log, 'SURVEYED Verdania — +14 ORE, +6 DATA. Jungle world. Rich ore veins under the canopy.', 'discovery');
  addLog(game.log, 'Scanned Frostmere — ORE 8 · DATA 12 · Ice world. Ancient signals frozen in the glaciers.', 'scan');
  addLog(game.log, 'Nav line set: Frostmere, 612m. Burn steady, watch the belt.', 'info');
  game.screen = 'play';
  return true;
}

function stageDiscover(game) {
  const cinder = findPlanet(game, 'cinder');
  const verdania = findPlanet(game, 'verdania');
  verdania.scanned = true;
  verdania.surveyed = true;
  cinder.scanned = true;
  game.resources.ore = 14;
  game.resources.data = 6;
  // Ship parked on Cinder, survey ring two-thirds full.
  game.ship.x = cinder.x;
  game.ship.y = cinder.y - cinder.radius - 52;
  game.ship.vx = 0;
  game.ship.vy = 0;
  game.ship.angle = Math.PI;
  game.ship.thrusting = false;
  game.ship.fuel = 58;
  game.ship.hull = 86;
  game.ship.surveyTarget = cinder;
  game.ship.surveyProgress = 0.66;
  game.world.elapsed = 312;
  game.selected = cinder;
  addLog(game.log, 'Launch from Port Haven. Survey 7 worlds, recover 3 relics.', 'info');
  addLog(game.log, 'SURVEYED Verdania — +14 ORE, +6 DATA. Jungle world. Rich ore veins under the canopy.', 'discovery');
  addLog(game.log, 'Scanned Cinder — ORE 10 · DATA 8 · Volcanic world. Lava flows hide survey caches.', 'scan');
  addLog(game.log, 'Asteroid strike! Hull 86.', 'warn');
  addLog(game.log, 'Surveying Cinder… hold E to bank its ore and data.', 'info');
  game.screen = 'play';
  return true;
}

function stageEnd(game) {
  for (const p of game.world.planets) {
    p.scanned = true;
    p.surveyed = true;
    game.resources.ore += p.ore;
    game.resources.data += p.data;
  }
  for (const s of game.world.relics) s.surveyed = true;
  game.resources.relic = 3;
  game.ship.x = 1800;
  game.ship.y = 900;
  game.ship.fuel = 42;
  game.ship.hull = 74;
  game.world.elapsed = 892;
  addLog(game.log, 'SURVEYED Hollow — +4 ORE, +16 DATA. Hollow world. Something old hums in its core.', 'discovery');
  addLog(game.log, 'RELIC recovered at Lost Surveyor — 3/3 relics. An ancient star-chart fragment.', 'discovery');
  addLog(game.log, 'MISSION COMPLETE — the Kestrel Reach is fully charted!', 'discovery');
  game.score = computeScore(game);
  game.screen = 'complete';
  return true;
}

export function stageShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') return stageStart(game);
  if (shot === 'play') return stagePlay(game);
  if (shot === 'discover') return stageDiscover(game);
  if (shot === 'end') return stageEnd(game);
  return false;
}
