// Starlight Surveyor — ship.js
// The survey ship: thrust with real inertia, fuel that only goes down while
// you burn, a hull that asteroids and the star can hurt, and the mission clock.

import { SHIP, STAR, STATION } from './config.js';

export function createShip() {
  return {
    x: STATION.x + 90,
    y: STATION.y + 40,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,   // nose points up at launch
    fuel: SHIP.fuelMax,
    hull: SHIP.hullMax,
    thrusting: false,
    thrustDir: 0,          // -1 / 0 / 1 per axis, set by input each frame
    invuln: 0,             // seconds of post-hit protection
    outOfFuelTimer: 0,
    surveyTarget: null,    // planet or relic site being surveyed
    surveyProgress: 0,
    scooping: false,
    docked: false,
  };
}

export function resetShip(ship) {
  const fresh = createShip();
  Object.assign(ship, fresh);
}

// One physics step. `keys` is {up,down,left,right} booleans; `dt` seconds.
// Returns an object describing what happened this step (for sound + log).
export function stepShip(ship, world, keys, dt) {
  const events = { hitAsteroid: false, heat: false, refuelled: false, scooped: false };

  // Steering: thrust in the pressed direction; the nose follows the thrust.
  let tx = 0;
  let ty = 0;
  if (keys.up) ty -= 1;
  if (keys.down) ty += 1;
  if (keys.left) tx -= 1;
  if (keys.right) tx += 1;

  const wantThrust = (tx !== 0 || ty !== 0) && ship.fuel > 0;
  ship.thrusting = wantThrust;
  if (wantThrust) {
    const len = Math.hypot(tx, ty);
    const scale = ship.stormScale || 1; // solar storms halve thrust
    const ax = (tx / len) * SHIP.thrust * scale;
    const ay = (ty / len) * SHIP.thrust * scale;
    ship.vx += ax * dt;
    ship.vy += ay * dt;
    ship.angle = Math.atan2(ay, ax) + Math.PI / 2;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
  }

  // The star's gravity well: a gentle pull that grows close in.
  const dxs = world.star.x - ship.x;
  const dys = world.star.y - ship.y;
  const ds = Math.hypot(dxs, dys);
  if (ds > world.star.radius + 40) {
    const pull = world.star.gravity / (ds * ds);
    ship.vx += (dxs / ds) * pull * dt;
    ship.vy += (dys / ds) * pull * dt;
  }

  // Drag: drift fades slowly, never instantly — flying feels like flying.
  const damp = Math.exp(-SHIP.drag * dt);
  ship.vx *= damp;
  ship.vy *= damp;

  // Cap speed so a long burn stays controllable.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // World edge: a soft wall that bounces the ship back in.
  const m = 30;
  if (ship.x < m) { ship.x = m; ship.vx = Math.abs(ship.vx) * 0.6; }
  if (ship.x > 3600 - m) { ship.x = 3600 - m; ship.vx = -Math.abs(ship.vx) * 0.6; }
  if (ship.y < m) { ship.y = m; ship.vy = Math.abs(ship.vy) * 0.6; }
  if (ship.y > 2400 - m) { ship.y = 2400 - m; ship.vy = -Math.abs(ship.vy) * 0.6; }

  if (ship.invuln > 0) ship.invuln -= dt;

  // Heat: inside the star's burn ring the hull cooks.
  if (ds < world.star.burnRadius) {
    ship.hull = Math.max(0, ship.hull - SHIP.heatDps * dt);
    events.heat = true;
  }

  // Docking at Port Haven refuels; scooping at Zephyria refuels too.
  const dockD = Math.hypot(ship.x - world.station.x, ship.y - world.station.y);
  ship.docked = dockD < world.station.dockRange && speed < 60;
  if (ship.docked && ship.fuel < SHIP.fuelMax) {
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + SHIP.refuelRate * dt);
    events.refuelled = true;
  }
  const zeph = world.planets.find((p) => p.id === 'zephyria');
  const scoopD = zeph ? Math.hypot(ship.x - zeph.x, ship.y - zeph.y) - zeph.radius : Infinity;
  ship.scooping = scoopD < 70 && scoopD > -10 && ship.fuel < SHIP.fuelMax;
  if (ship.scooping) {
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + SHIP.fuelScoopRate * dt);
    events.scooped = true;
  }

  // Out of fuel, far from help: the clock runs out.
  if (ship.fuel <= 0 && !ship.docked && !ship.scooping) {
    ship.outOfFuelTimer += dt;
  } else {
    ship.outOfFuelTimer = 0;
  }

  return events;
}

// Asteroid collision: bounce off, lose hull, brief protection.
export function hitAsteroid(ship, rock) {
  if (ship.invuln > 0) return false;
  ship.hull = Math.max(0, ship.hull - SHIP.asteroidHit);
  const dx = ship.x - rock.x;
  const dy = ship.y - rock.y;
  const d = Math.hypot(dx, dy) || 1;
  ship.vx = (dx / d) * 190;
  ship.vy = (dy / d) * 190;
  ship.invuln = 1.2;
  return true;
}
