# MONSOON DUEL — Heron vs Monitor on the Flooded Terrace

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Alim-14-code/best-two-player-fighting-game-20261129-1200-r3/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Alim-14-code/best-two-player-fighting-game-20261129-1200-r3/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

A complete two-player fighting game for the make.fun bounty
**best-two-player-fighting-game-20261129-1200**. Two original fighters — Sari
the grey heron and Biawak the monitor lizard — duel on a flooded rice terrace
at dusk, in the rain, under lightning. First to two rounds wins.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step, no network requests, no assets to download.

- **Player 1 (heron, left):** A/D move · W jump · S block · F jab (Beak Peck)
  · G kick (Wing Slash) · H sweep (Reed Sweep) · R special (Monsoon Dive)
- **Player 2 (monitor, right):** ←/→ move · ↑ jump · ↓ block · K jab (Snap
  Bite) · L kick (Claw Rake) · ; sweep (Tail Swipe) · ' special (Tail Cyclone)
- **Enter:** rematch after a K.O.

## What makes it a fight

- **Moves with distinct reach and recovery:** the heron out-ranges with a
  long beak and wing; the monitor hits harder up close with bite, claw and a
  168px tail sweep. Every move shows its range as a dashed arc on the ground,
  and the live strike zone flashes yellow while it is active.
- **Rounds that reward reading your opponent:** best of 3, 60-second timer,
  blocking (with chip damage), hitstun, knockback, hitstop freeze frames, and
  a special meter that fills as you land blows — spend it on a Monsoon Dive
  or Tail Cyclone.
- **Feel and polish:** hit sparks and water ripples on every landing blow,
  rain, lightning flashes, sun glitter on the flood water, and WebAudio
  effects built from oscillators (no audio files).
- **A round that ends with a winner:** K.O. banner, the loser flat on the
  terrace, and a winner screen naming the victor and the round score.

## Structure

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas + module entry point |
| `game/src/config.js` | Arena, fighter definitions, the move table |
| `game/src/input.js` | Keyboard state, per-player bindings, CPU autopilot |
| `game/src/fighters.js` | Fighter bodies, states, moves, hit resolution |
| `game/src/world.js` | The terrace stage: sky, rain, lightning, sparks |
| `game/src/render.js` | Fighters, HUD, health bars, title and K.O. screens |
| `game/src/audio.js` | WebAudio hit/block/swing/K.O. effects |
| `game/src/shots.js` | Screenshot staging (`?shot=cover\|range\|ko\|title`) |
| `game/src/main.js` | The loop and the match state machine |

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `vendor/makefun-game.ts`.

## Screenshots

1. `1-cover.jpg` — mid-fight: the heron's wing slash lands on the monitor.
2. `2-range.jpg` — round start: both fighters, full health, range arcs visible.
3. `3-ko.jpg` — K.O.: the winner screen after the final round.
4. `4-title.jpg` — the title screen with the CPU demo playing behind it.

All four are real renders of this game's own code in a browser.

## License

MIT — see [LICENSE](LICENSE).
