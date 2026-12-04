// Starlight Surveyor — scan.js
// Scanning and surveying: the two verbs that turn a flight into exploration.
// Scan (Space, or click a planet) reveals a place from range. Survey (hold E
// close in) is what banks its resources and writes the discovery into the log.

import { SHIP, WIN_PLANETS, WIN_RELICS } from './config.js';
import { addLog } from './log.js';
import { nearestPlanet, nearestRelicSite, planetsSurveyed, relicsFound } from './world.js';

// Scan the nearest scannable body in range. Returns the body scanned, or null.
export function scanNearest(game) {
  const { ship, world } = game;
  const p = nearestPlanet(world, ship.x, ship.y);
  const r = nearestRelicSite(world, ship.x, ship.y);
  let target = null;
  let kind = '';
  if (p.planet && p.distance <= SHIP.scanRange) { target = p.planet; kind = 'planet'; }
  if (r.site && r.distance <= SHIP.scanRange && (!target || r.distance < p.distance)) {
    target = r.site; kind = 'relic';
  }
  if (!target) {
    addLog(game.log, 'Scan: nothing in range. Fly closer to a world.', 'warn');
    return null;
  }
  target.scanned = true;
  game.selected = target;
  if (kind === 'planet') {
    addLog(game.log, `Scanned ${target.name} — ORE ${target.ore} · DATA ${target.data} · ${target.blurb}`, 'scan');
  } else {
    addLog(game.log, `Scanned ${target.name} — a derelict hull. A RELIC waits inside.`, 'scan');
  }
  return { target, kind };
}

// One survey step while E is held near a body. Completes the survey when the
// progress ring fills; returns 'done' | 'progress' | 'none'.
export function stepSurvey(game, dt) {
  const { ship, world } = game;
  const p = nearestPlanet(world, ship.x, ship.y);
  const r = nearestRelicSite(world, ship.x, ship.y);
  let target = null;
  let kind = '';
  if (p.planet && p.distance <= SHIP.surveyRange && !p.planet.surveyed) { target = p.planet; kind = 'planet'; }
  if (r.site && r.distance <= SHIP.surveyRange && !r.site.surveyed && (!target || r.distance < p.distance)) {
    target = r.site; kind = 'relic';
  }
  if (!target) {
    ship.surveyTarget = null;
    ship.surveyProgress = 0;
    return 'none';
  }
  ship.surveyTarget = target;
  ship.surveyProgress += dt / SHIP.surveySeconds;
  if (ship.surveyProgress < 1) return 'progress';
  ship.surveyProgress = 0;
  ship.surveyTarget = null;
  completeSurvey(game, target, kind);
  return 'done';
}

function completeSurvey(game, target, kind) {
  target.surveyed = true;
  if (kind === 'planet') {
    game.resources.ore += target.ore;
    game.resources.data += target.data;
    addLog(game.log, `SURVEYED ${target.name} — +${target.ore} ORE, +${target.data} DATA. ${target.blurb}`, 'discovery');
    if (target.fuelScoop) {
      addLog(game.log, 'Zephyria clouds are scoopable: fly low to refuel.', 'info');
    }
  } else {
    game.resources.relic += 1;
    addLog(game.log, `RELIC recovered at ${target.name} — ${relicsFound(game.world)}/${WIN_RELICS} relics. An ancient star-chart fragment.`, 'discovery');
  }
  const done = planetsSurveyed(game.world);
  if (done === WIN_PLANETS && relicsFound(game.world) === WIN_RELICS) {
    game.screen = 'complete';
    game.score = computeScore(game);
    addLog(game.log, 'MISSION COMPLETE — the Kestrel Reach is fully charted!', 'discovery');
  }
}

// Score: faster charting and richer hauls score higher.
export function computeScore(game) {
  const timeBonus = Math.max(0, 2400 - Math.floor(game.world.elapsed * 2));
  const haul = game.resources.ore * 10 + game.resources.data * 12 + game.resources.relic * 150;
  const hullBonus = Math.floor(game.ship.hull);
  return timeBonus + haul + hullBonus;
}
