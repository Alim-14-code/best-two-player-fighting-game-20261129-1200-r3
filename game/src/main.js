// MONSOON DUEL — the match. One file, one job: own the loop and the match
// state machine (title → round intro → fight → round end → K.O. winner),
// resolve hits, run the timer, and hand every frame to the renderers.

import { ARENA } from './config.js';
import { Fighter } from './fighters.js';
import { Stage } from './world.js';
import { bindKeyboard, readPlayer, cpuInput, anyKeyPressed, endFrame } from './input.js';
import { drawHud, drawFighter, drawRangeArc, drawTitle, drawCenterBanner, drawWinner, drawControlsFooter } from './render.js';
import { ensureAudio, playHit, playBlock, playSwing, playKo, playRound } from './audio.js';
import { shotParam, applyShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const state = {
  phase: 'title', // title | intro | fight | roundEnd | over
  round: 1,
  timeLeft: ARENA.roundTime,
  tick: 0,
  hitstop: 0,
  banner: '',
  bannerTimer: 0,
  winner: null,
  loser: null,
  frozen: false,
};

const p1 = new Fighter('heron', 420, 1);
const p2 = new Fighter('monitor', 860, -1);
const stage = new Stage();
state.p1 = p1;
state.p2 = p2;
state.stage = stage;

bindKeyboard();

function startRound(n) {
  state.round = n;
  state.timeLeft = ARENA.roundTime;
  state.phase = 'intro';
  state.banner = 'ROUND ' + n;
  state.bannerTimer = 90;
  p1.reset(420, 1);
  p2.reset(860, -1);
  playRound();
}

function startMatch() {
  p1.roundsWon = 0;
  p2.roundsWon = 0;
  startRound(1);
}

function endRound(winner, loser, byTimeout) {
  winner.roundsWon++;
  state.phase = 'roundEnd';
  state.banner = byTimeout ? 'TIME UP — ' + winner.name + ' TAKES IT' : winner.name + ' TAKES ROUND ' + state.round;
  state.bannerTimer = 110;
  state.roundWinner = winner;
  if (winner.roundsWon >= ARENA.roundsToWin) {
    state.phase = 'over';
    state.winner = winner;
    state.loser = loser;
    playKo();
  }
}

// One hit check per frame per attacker, only while the strike is live.
function resolveHits(attacker, defender) {
  if (!attacker.attack || attacker.attack.didHit) return;
  const zone = attacker.strikeZone();
  if (!zone) return;
  const dLeft = defender.x - defender.w / 2;
  const dRight = defender.x + defender.w / 2;
  const dTop = defender.y - defender.h;
  const dBottom = defender.y;
  const overlap = zone.x1 > dLeft && zone.x0 < dRight && zone.y1 > dTop && zone.y0 < dBottom;
  if (!overlap) return;
  attacker.attack.didHit = true;
  const blocked = defender.state === 'block';
  const dealt = defender.takeHit(attacker.attack.def, attacker);
  attacker.gainMeter(attacker.attack.def.meter);
  const cx = (Math.max(zone.x0, dLeft) + Math.min(zone.x1, dRight)) / 2;
  const cy = (zone.y0 + zone.y1) / 2;
  stage.burst(cx, cy, blocked ? '#4cc9f0' : '#ffd23e', blocked ? 10 : 20);
  state.hitstop = blocked ? 3 : attacker.attack.def.damage >= 11 ? 7 : 5;
  if (blocked) playBlock(); else playHit(attacker.attack.def.damage >= 11);
  if (defender.hp <= 0) endRound(attacker, defender, false);
}

function update() {
  state.tick++;
  stage.update();
  if (state.frozen) return;
  if (state.phase === 'title') {
    // CPU demo behind the title screen.
    p1.update(cpuInput(p1, p2, state.tick), p2);
    p2.update(cpuInput(p2, p1, state.tick), p1);
    resolveHits(p1, p2);
    resolveHits(p2, p1);
    if (p1.hp <= 0 || p2.hp <= 0) { p1.reset(420, 1); p2.reset(860, -1); }
    if (anyKeyPressed()) { ensureAudio(); startMatch(); }
    return;
  }
  if (state.phase === 'over') {
    if (anyKeyPressed()) startMatch();
    return;
  }
  if (state.bannerTimer > 0) state.bannerTimer--;
  if (state.phase === 'intro') {
    if (state.bannerTimer <= 0) { state.phase = 'fight'; state.banner = 'FIGHT!'; state.bannerTimer = 40; }
    return;
  }
  if (state.phase === 'roundEnd') {
    if (state.bannerTimer <= 0) {
      if (state.roundWinner && state.roundWinner.roundsWon >= ARENA.roundsToWin) { state.phase = 'over'; return; }
      startRound(state.round + 1);
    }
    return;
  }
  // Fight phase.
  if (state.hitstop > 0) { state.hitstop--; return; }
  state.timeLeft -= 1 / 60;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    const winner = p1.hp === p2.hp ? (p1.x < p2.x ? p1 : p2) : (p1.hp > p2.hp ? p1 : p2);
    const loser = winner === p1 ? p2 : p1;
    endRound(winner, loser, true);
    return;
  }
  const in1 = readPlayer('p1', p1, p2);
  const in2 = readPlayer('p2', p2, p1);
  const before1 = p1.attack;
  const before2 = p2.attack;
  p1.update(in1, p2);
  p2.update(in2, p1);
  if (p1.attack && p1.attack !== before1) playSwing();
  if (p2.attack && p2.attack !== before2) playSwing();
  resolveHits(p1, p2);
  resolveHits(p2, p1);
}

function render() {
  stage.draw(ctx);
  drawRangeArc(ctx, p1);
  drawRangeArc(ctx, p2);
  drawFighter(ctx, p1);
  drawFighter(ctx, p2);
  if (state.phase === 'title') { drawTitle(ctx, state.tick); return; }
  drawHud(ctx, p1, p2, state.round, state.timeLeft, state.phase);
  if (state.phase === 'over' && state.winner) { drawWinner(ctx, state.winner, state.loser); return; }
  if (state.bannerTimer > 0 && state.banner) drawCenterBanner(ctx, state.banner, '');
  drawControlsFooter(ctx);
}

function loop() {
  update();
  render();
  endFrame();
  requestAnimationFrame(loop);
}

// Screenshot staging: ?shot=cover|range|ko|title freezes the live game in
// that pose so the shot is a real render of the game's own code.
const shot = shotParam();
if (shot) applyShot(state, shot);

loop();
