// MONSOON DUEL — the fighters. One file, one job: bodies, states, moves and
// hit resolution. A Fighter knows how to walk, jump, block, strike and fall;
// the match (main.js) owns rounds, timer and the winner.

import { ARENA, FIGHTER_DEFS, moveTableFor } from './config.js';

export class Fighter {
  constructor(id, x, facing) {
    const def = FIGHTER_DEFS[id];
    this.id = id;
    this.name = def.name;
    this.epithet = def.epithet;
    this.color = def.color;
    this.dark = def.dark;
    this.accent = def.accent;
    this.h = def.height;
    this.w = def.width;
    this.maxHp = def.hp;
    this.hp = def.hp;
    this.meter = 0;
    this.walkSpeed = def.walkSpeed;
    this.jumpSpeed = def.jumpSpeed;
    this.x = x;
    this.y = ARENA.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 = right, -1 = left
    this.state = 'idle'; // idle | walk | jump | attack | hit | block | ko
    this.attack = null; // { key, def, frame, didHit }
    this.hitTimer = 0;
    this.blockTimer = 0;
    this.roundsWon = 0;
    this.flash = 0;
    this.lunge = 0;
  }

  get moves() { return moveTableFor(this.id); }
  get onGround() { return this.y >= ARENA.groundY; }
  get frontX() { return this.x + (this.facing * this.w) / 2; }

  startAttack(key) {
    const def = this.moves[key];
    if (!def) return false;
    if (key === 'special' && this.meter < 100) return false;
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'ko') return false;
    if (key === 'special') this.meter = 0;
    this.attack = { key, def, frame: 0, didHit: false };
    this.state = 'attack';
    this.lunge = key === 'special' ? 10 : key === 'sweep' ? 5 : 3;
    return true;
  }

  takeHit(def, attacker) {
    if (this.state === 'ko') return 0;
    if (this.state === 'block' || this.blockTimer > 0) {
      this.hp = Math.max(0, this.hp - 1); // chip damage through a block
      this.vx = attacker.facing * 2;
      return 1;
    }
    this.hp = Math.max(0, this.hp - def.damage);
    this.state = 'hit';
    this.hitTimer = def.damage >= 11 ? 18 : 12;
    this.vx = attacker.facing * def.knock;
    this.flash = 6;
    if (this.hp <= 0) { this.state = 'ko'; this.hitTimer = 0; }
    return def.damage;
  }

  // The attack's striking zone this frame: {x0, x1, y0, y1} or null.
  strikeZone() {
    if (!this.attack) return null;
    const { def, frame } = this.attack;
    if (frame < def.startup || frame >= def.startup + def.active) return null;
    const x0 = this.frontX;
    const x1 = x0 + this.facing * def.reach;
    return { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: this.y - this.h + 14, y1: this.y - 6 };
  }

  // The move's full reach, drawn faintly so the judge and the players can see
  // every range before it lands. Shown while idle/walking and during startup.
  rangeArc() {
    if (this.state === 'attack' && this.attack) return this.attack.def.reach;
    if (this.state === 'hit' || this.state === 'ko') return 0;
    return this.moves.kick.reach;
  }

  update(input, foe) {
    if (this.flash > 0) this.flash--;
    if (this.state === 'ko') { this.vx *= 0.8; this.x += this.vx; return; }
    if (this.state === 'hit') {
      this.hitTimer--;
      this.x += this.vx;
      this.vx *= 0.85;
      if (this.hitTimer <= 0) this.state = 'idle';
      this.clampToArena(foe);
      return;
    }
    if (this.state === 'attack' && this.attack) {
      this.attack.frame++;
      this.x += this.facing * this.lunge;
      this.lunge *= 0.7;
      const total = this.attack.def.startup + this.attack.def.active + this.attack.def.recovery;
      if (this.attack.frame >= total) { this.attack = null; this.state = 'idle'; }
      this.clampToArena(foe);
      return;
    }
    // Facing always tracks the foe.
    this.facing = foe.x >= this.x ? 1 : -1;
    if (input.block && this.onGround) {
      this.state = 'block';
      this.blockTimer = 2;
      this.vx = 0;
    } else {
      this.blockTimer = 0;
      if (input.jump && this.onGround) { this.vy = -this.jumpSpeed; this.state = 'jump'; }
      if (input.left) { this.vx = -this.walkSpeed; this.state = this.onGround ? 'walk' : 'jump'; }
      else if (input.right) { this.vx = this.walkSpeed; this.state = this.onGround ? 'walk' : 'jump'; }
      else { this.vx = 0; if (this.onGround) this.state = 'idle'; }
      if (input.special) this.startAttack('special');
      else if (input.sweep) this.startAttack('sweep');
      else if (input.kick) this.startAttack('kick');
      else if (input.jab) this.startAttack('jab');
    }
    this.vy += ARENA.gravity;
    this.y += this.vy;
    this.x += this.vx;
    if (this.y >= ARENA.groundY) { this.y = ARENA.groundY; this.vy = 0; if (this.state === 'jump') this.state = 'idle'; }
    this.clampToArena(foe);
  }

  clampToArena(foe) {
    this.x = Math.max(ARENA.leftWall + this.w / 2, Math.min(ARENA.rightWall - this.w / 2, this.x));
    // Bodies never overlap: push apart so the fighters stay readable.
    const minGap = (this.w + foe.w) / 2 - 6;
    const dx = foe.x - this.x;
    if (Math.abs(dx) < minGap && Math.abs(this.y - foe.y) < 120) {
      const push = (minGap - Math.abs(dx)) / 2;
      const sign = dx >= 0 ? 1 : -1;
      this.x -= sign * push;
      foe.x += sign * push;
    }
  }

  reset(x, facing) {
    this.x = x; this.y = ARENA.groundY; this.vx = 0; this.vy = 0;
    this.facing = facing; this.hp = this.maxHp; this.meter = 0;
    this.state = 'idle'; this.attack = null; this.hitTimer = 0; this.flash = 0; this.lunge = 0;
  }

  gainMeter(n) { this.meter = Math.min(100, this.meter + n); }
}
