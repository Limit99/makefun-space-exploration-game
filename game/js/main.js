// Starlight Surveyor — main.js
// The game loop and the glue: screens, storms, clicks, win/lose, and the
// ?shot= staging hook. Everything else lives in one-job modules.

import { SEED_DEFAULT, SHIP } from './config.js';
import { buildWorld } from './world.js';
import { createShip, hitAsteroid, resetShip, stepShip } from './ship.js';
import { createInput, attachInput, consumeEdges } from './input.js';
import { addLog, createLog } from './log.js';
import { scanNearest, stepSurvey, computeScore } from './scan.js';
import { drawGame, cameraFor } from './render.js';
import { createAudio, unlockAudio, setMuted, setThrustHum, playScan, playDiscovery, playHit, playAlarm, playClick } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || SEED_DEFAULT;

export function createGame() {
  const world = buildWorld(seed);
  const game = {
    world,
    ship: createShip(),
    input: createInput(),
    log: createLog(),
    audio: createAudio(),
    resources: { ore: 0, data: 0, relic: 0 },
    screen: 'title',
    selected: null,
    score: 0,
    endReason: '',
    alarmAt: 0,
    stormWarned: false,
    tanksFullAnnounced: false,
  };
  return game;
}

const game = createGame();
attachInput(game.input, canvas);

function screenToWorld(game, sx, sy) {
  const cam = cameraFor(game.ship);
  return { x: sx + cam.x, y: sy + cam.y };
}

// Click handling: on the title screen a click launches; in play a click on a
// body selects + scans it and sets the nav line; on an end screen it restarts.
function handleClick(game, click) {
  if (!click) return;
  unlockAudio(game.audio);
  if (game.screen === 'title') {
    startGame(game);
    return;
  }
  if (game.screen === 'over' || game.screen === 'complete') {
    restartGame(game);
    return;
  }
  if (game.screen !== 'play') return;
  const w = screenToWorld(game, click.x, click.y);
  let best = null;
  let bd = Infinity;
  for (const p of game.world.planets) {
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    if (d < p.radius + 26 && d < bd) { bd = d; best = p; }
  }
  for (const s of game.world.relics) {
    const d = Math.hypot(s.x - w.x, s.y - w.y);
    if (d < s.radius + 26 && d < bd) { bd = d; best = s; }
  }
  if (best) {
    game.selected = best;
    game.input.navTarget = best;
    best.scanned = true;
    if (best.ore !== undefined) {
      addLog(game.log, `Scanned ${best.name} — ORE ${best.ore} · DATA ${best.data} · ${best.blurb}`, 'scan');
    } else {
      addLog(game.log, `Scanned ${best.name} — a derelict hull. A RELIC waits inside.`, 'scan');
    }
    playScan(game.audio);
    return;
  }
  // Clicked empty space: clear the nav line.
  game.input.navTarget = null;
}

function startGame(game) {
  game.screen = 'play';
  unlockAudio(game.audio);
  playClick(game.audio);
  addLog(game.log, 'Launch from Port Haven. Survey 7 worlds, recover 3 relics.', 'info');
  addLog(game.log, 'Tip: scan a world first (SPACE), then fly in and hold E.', 'info');
}

function restartGame(game) {
  // Keep the one input object the DOM listeners write into, and the audio
  // context, so restarts never stack listeners.
  const input = game.input;
  const audio = game.audio;
  const fresh = createGame();
  Object.assign(game, fresh);
  game.input = input;
  game.audio = audio;
  game.input.keys.up = game.input.keys.down = game.input.keys.left = game.input.keys.right = false;
  game.input.surveyHeld = false;
  game.input.navTarget = null;
  game.screen = 'play';
  addLog(game.log, 'Launch from Port Haven. Survey 7 worlds, recover 3 relics.', 'info');
}

function endGame(game, reason) {
  game.screen = 'over';
  game.endReason = reason;
  game.score = computeScore(game);
  setThrustHum(game.audio, false);
  addLog(game.log, reason, 'warn');
}

function stepStorm(game, dt) {
  const w = game.world;
  if (w.stormActive) {
    w.stormLeft -= dt;
    if (w.stormLeft <= 0) {
      w.stormActive = false;
      w.stormTimer = 24 + Math.random() * 14;
      addLog(game.log, 'Solar storm has passed. Skies clear.', 'info');
    }
    return;
  }
  w.stormTimer -= dt;
  if (w.stormTimer <= 8 && !w.stormWarned) {
    w.stormWarned = true;
    addLog(game.log, 'WARNING: solar storm inbound — thrust will be halved.', 'warn');
    playAlarm(game.audio);
  }
  if (w.stormTimer <= 0) {
    w.stormActive = true;
    w.stormLeft = 9;
    w.stormWarned = false;
    addLog(game.log, 'SOLAR STORM — thrust halved. Hold steady!', 'warn');
  }
}

function update(game, dt) {
  const edges = consumeEdges(game.input);
  if (edges.mute) setMuted(game.audio, !game.audio.muted);

  if (game.screen === 'title') {
    if (edges.enter || edges.click) handleClick(game, edges.click || { x: 640, y: 540 });
    return;
  }
  if (game.screen === 'pause') {
    if (edges.pause || edges.enter) { game.screen = 'play'; playClick(game.audio); }
    if (edges.restart) restartGame(game);
    return;
  }
  if (game.screen === 'over' || game.screen === 'complete') {
    if (edges.restart || edges.enter || edges.click) restartGame(game);
    return;
  }

  // --- play ---
  if (edges.pause) { game.screen = 'pause'; setThrustHum(game.audio, false); return; }
  if (edges.restart) { restartGame(game); return; }
  handleClick(game, edges.click);
  if (edges.scan) {
    const found = scanNearest(game);
    if (found) playScan(game.audio);
  }

  // Storms halve thrust: scale the ship's thrust input through the keys.
  const keys = { ...game.input.keys };
  if (game.world.stormActive) {
    // Halving is applied inside stepShip via a thrust scale on the ship.
    game.ship.stormScale = 0.5;
  } else {
    game.ship.stormScale = 1;
  }
  const events = stepShip(game.ship, game.world, keys, dt);
  game.world.elapsed += dt;
  stepStorm(game, dt);

  // Asteroid drift + collisions.
  for (const rock of game.world.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.angle += rock.spin * dt;
    // Keep the belt orbiting the star: pull strays back onto their ring.
    const dx = rock.x - game.world.star.x;
    const dy = rock.y - game.world.star.y;
    const d = Math.hypot(dx, dy);
    if (d > 760 || d < 440) {
      const a = Math.atan2(dy, dx);
      const nd = d > 760 ? 700 : 500;
      rock.x = game.world.star.x + Math.cos(a) * nd;
      rock.y = game.world.star.y + Math.sin(a) * nd;
    }
    const hitD = Math.hypot(game.ship.x - rock.x, game.ship.y - rock.y);
    if (hitD < rock.r + SHIP.radius - 2) {
      if (hitAsteroid(game.ship, rock)) {
        playHit(game.audio);
        addLog(game.log, `Asteroid strike! Hull ${Math.ceil(game.ship.hull)}.`, 'warn');
      }
    }
  }

  // Surveying while E is held.
  if (game.input.surveyHeld) {
    const result = stepSurvey(game, dt);
    if (result === 'done') playDiscovery(game.audio);
  } else {
    game.ship.surveyTarget = null;
    game.ship.surveyProgress = 0;
  }

  // Heat + refuel + scoop feedback: the "tanks full" line fires once per
  // docking, never once per frame while sitting at full fuel.
  if (events.heat && game.world.elapsed - game.alarmAt > 1) {
    game.alarmAt = game.world.elapsed;
    addLog(game.log, 'WARNING: inside the burn ring of Solace — hull cooking!', 'warn');
  }
  if (events.refuelled && game.ship.fuel >= SHIP.fuelMax - 0.5 && !game.tanksFullAnnounced) {
    game.tanksFullAnnounced = true;
    addLog(game.log, 'Tanks full. The Reach is waiting.', 'info');
  }
  if (!game.ship.docked) game.tanksFullAnnounced = false;

  setThrustHum(game.audio, game.ship.thrusting);
  if (game.ship.hull <= 0) {
    endGame(game, 'HULL BREACH — the survey ship is lost');
  } else if (game.ship.outOfFuelTimer > 6) {
    endGame(game, 'OUT OF FUEL — adrift in the dark');
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(game, dt);
  drawGame(ctx, game, now / 1000);
  requestAnimationFrame(frame);
}

// ?shot= staging for deterministic screenshots (see shots.js).
const staged = stageShot(game, params);
if (!staged) {
  requestAnimationFrame(frame);
} else {
  drawGame(ctx, game, 1.2);
  window.__shotReady = true;
}

// Debug / playtest hook: the real game state, read-only for tests.
window.__starlight = { game, createGame, buildWorld };
