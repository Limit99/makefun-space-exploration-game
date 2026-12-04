# 🚀 Starlight Surveyor

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![make.fun rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Limit99/makefun-space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![make.fun reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Limit99/makefun-space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An original 2D space exploration game built for the [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty on make.fun.

## The game

You are the pilot of a survey ship charting the **Kestrel Reach** — a star system
with seven named worlds, three lost relics, an asteroid belt, and one very hot star.
Survey all **7 planets** and recover all **3 relics** to complete the mission.

- **Thrust & drift** — real inertia: burns cost fuel, drift never fully stops, and the star's gravity pulls at you.
- **Fuel is a decision** — every burn spends it. Dock at **Port Haven** to refuel, or scoop fuel low over the gas giant **Zephyria**.
- **Scan & survey** — scan a world from range (SPACE or click), then fly in close and hold **E** to survey it and bank its **ORE** and **DATA**.
- **A log of what was found** — every scan, survey, relic, storm and warning is written into the discovery log on screen.
- **Hazards** — the asteroid belt, the burn ring of the star **Solace**, and solar storms that halve your thrust.
- **Win / lose** — chart everything for Mission Complete; lose your hull or run dry far from help and the Reach keeps its secrets.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server).
No network requests, no build step, no cookies — everything runs from the files in `game/`.

| Input | Action |
|---|---|
| WASD / arrow keys | Thrust (with drift) |
| SPACE | Scan the nearest world |
| Hold E | Survey a world up close |
| Click a planet | Scan it + set a nav line |
| P | Pause |
| M | Mute |
| R | Restart |
| ENTER / click | Launch / play again |

## Screenshots

Staged deterministically with `?shot=start|play|discover|end&seed=1` — real renders of the game's own code.

## Tech

Plain HTML5 canvas + ES modules, no libraries, no network. Synthesised WebAudio sounds (no audio files). Source is split into one-job files: `config.js`, `random.js`, `world.js`, `ship.js`, `input.js`, `audio.js`, `scan.js`, `log.js`, `render.js`, `shots.js`, `main.js`.
