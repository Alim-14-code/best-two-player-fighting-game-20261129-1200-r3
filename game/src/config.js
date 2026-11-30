// MONSOON DUEL — shared tuning, fighter definitions and the move table.
// One file, one job: every number the fight balances on lives here.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 612,
  leftWall: 70,
  rightWall: 1210,
  roundTime: 60,
  roundsToWin: 2,
  gravity: 0.9,
  walkSpeed: 3.4,
  jumpSpeed: 15.5,
};

export const FIGHTER_DEFS = {
  heron: {
    id: 'heron',
    name: 'SARI',
    epithet: 'the Grey Heron',
    color: '#e8f1f8',
    dark: '#7fa3bd',
    accent: '#ffb03a',
    height: 168,
    width: 64,
    hp: 100,
    walkSpeed: 3.7,
    jumpSpeed: 16.5,
  },
  monitor: {
    id: 'monitor',
    name: 'BIAWAK',
    epithet: 'the Monitor Lizard',
    color: '#8fae4e',
    dark: '#4c6b2a',
    accent: '#ff5a3c',
    height: 132,
    width: 96,
    hp: 100,
    walkSpeed: 3.1,
    jumpSpeed: 14.5,
  },
};

// Every move: reach (px from the fighter's front), damage, startup/active/recovery
// frames, knockback and the meter it builds. Distinct reach + recovery per move
// is the match-up: heron out-ranges, monitor hits harder up close.
export const MOVES = {
  jab:    { name: 'Beak Peck',   reach: 92,  damage: 5,  startup: 5,  active: 4, recovery: 9,  knock: 3,  meter: 8 },
  kick:   { name: 'Wing Slash',  reach: 128, damage: 8,  startup: 9,  active: 5, recovery: 15, knock: 6,  meter: 12 },
  sweep:  { name: 'Reed Sweep',  reach: 148, damage: 10, startup: 13, active: 5, recovery: 21, knock: 9,  meter: 16 },
  special:{ name: 'Monsoon Dive',reach: 178, damage: 16, startup: 17, active: 8, recovery: 26, knock: 13, meter: -100 },
};

export const MONITOR_MOVES = {
  jab:    { name: 'Snap Bite',   reach: 84,  damage: 6,  startup: 5,  active: 4, recovery: 9,  knock: 3,  meter: 8 },
  kick:   { name: 'Claw Rake',   reach: 112, damage: 9,  startup: 8,  active: 5, recovery: 14, knock: 6,  meter: 12 },
  sweep:  { name: 'Tail Swipe',  reach: 168, damage: 11, startup: 14, active: 6, recovery: 22, knock: 10, meter: 16 },
  special:{ name: 'Tail Cyclone',reach: 188, damage: 17, startup: 18, active: 9, recovery: 27, knock: 14, meter: -100 },
};

export function moveTableFor(fighterId) {
  return fighterId === 'monitor' ? MONITOR_MOVES : MOVES;
}

export const CONTROLS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG', sweep: 'KeyH', special: 'KeyR' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'KeyK', kick: 'KeyL', sweep: 'Semicolon', special: 'Quote' },
};
