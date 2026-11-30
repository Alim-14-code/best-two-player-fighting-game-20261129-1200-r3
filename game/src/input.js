// MONSOON DUEL — keyboard input. One file, one job: raw keys in, named
// per-player actions out. Also owns the demo autopilot (CPU vs CPU) used by
// the title screen and by screenshot staging.

import { CONTROLS } from './config.js';

const held = new Set();
const pressed = new Set();

export function bindKeyboard() {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
}

export function endFrame() {
  pressed.clear();
}

export function readPlayer(which, fighter, foe) {
  const c = CONTROLS[which];
  return {
    left: held.has(c.left),
    right: held.has(c.right),
    jump: pressed.has(c.jump),
    block: held.has(c.block),
    jab: pressed.has(c.jab),
    kick: pressed.has(c.kick),
    sweep: pressed.has(c.sweep),
    special: pressed.has(c.special),
  };
}

export function anyKeyPressed() {
  return pressed.size > 0;
}

// Simple readable CPU: walk into range, strike when in reach, block sometimes,
// jump away from the corner. Deterministic enough to stage a lively fight.
export function cpuInput(fighter, foe, tick) {
  const dist = Math.abs(foe.x - fighter.x);
  const dir = foe.x > fighter.x ? 1 : -1;
  const reach = 130;
  const out = { left: false, right: false, jump: false, block: false, jab: false, kick: false, sweep: false, special: false };
  const seed = (tick * 7919 + (fighter.id === 'heron' ? 13 : 71)) % 1000;
  if (fighter.state !== 'idle' && fighter.state !== 'walk') return out;
  if (foe.attack && foe.attack.active && dist < 190 && seed < 260) { out.block = true; return out; }
  if (dist > reach) { if (dir > 0) out.right = true; else out.left = true; }
  if (dist <= 95 && seed < 420) out.jab = true;
  else if (dist <= 135 && seed < 620) out.kick = true;
  else if (dist <= 170 && seed < 720) out.sweep = true;
  else if (fighter.meter >= 100 && dist <= 190 && seed < 820) out.special = true;
  if (fighter.x < 120 && seed < 80) out.jump = true;
  if (fighter.x > 1160 && seed < 80) out.jump = true;
  return out;
}
