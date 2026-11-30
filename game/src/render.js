// MONSOON DUEL — everything the eye reads. One file, one job: draw the two
// fighters (heron tall and pale, monitor low and green), the big health bars,
// timer, round pips, meters, visible move ranges, and the title / KO screens.

import { ARENA } from './config.js';

function bar(ctx, x, y, w, h, frac, fill, flip) {
  ctx.fillStyle = '#101c26';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x, y, w, h);
  const fw = Math.max(0, w * frac);
  ctx.fillStyle = fill;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  ctx.strokeStyle = '#e8d9a8';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
}

export function drawHud(ctx, p1, p2, round, timeLeft, phase) {
  // Player 1 health (left) and Player 2 health (right).
  bar(ctx, 40, 26, 480, 30, p1.hp / p1.maxHp, p1.hp > 25 ? '#7ed957' : '#ff5a3c', false);
  bar(ctx, 760, 26, 480, 30, p2.hp / p2.maxHp, p2.hp > 25 ? '#7ed957' : '#ff5a3c', true);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1  ' + p1.name, 44, 82);
  ctx.textAlign = 'right';
  ctx.fillText(p2.name + '  P2', 1236, 82);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.fillText(p1.epithet, 44, 106);
  ctx.textAlign = 'right';
  ctx.fillText(p2.epithet, 1236, 106);
  // Round timer, centre.
  ctx.fillStyle = '#101c26';
  ctx.fillRect(590, 18, 100, 56);
  ctx.strokeStyle = '#e8d9a8'; ctx.lineWidth = 2;
  ctx.strokeRect(590, 18, 100, 56);
  ctx.fillStyle = phase === 'fight' ? '#fff' : '#ffd98a';
  ctx.font = 'bold 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timeLeft))), 640, 60);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.beginPath(); ctx.arc(500 - i * 30, 40, 10, 0, Math.PI * 2);
    ctx.fillStyle = p1.roundsWon > i ? '#ffd23e' : '#2c3d4a'; ctx.fill();
    ctx.strokeStyle = '#e8d9a8'; ctx.stroke();
    ctx.beginPath(); ctx.arc(780 + i * 30, 40, 10, 0, Math.PI * 2);
    ctx.fillStyle = p2.roundsWon > i ? '#ffd23e' : '#2c3d4a'; ctx.fill();
    ctx.strokeStyle = '#e8d9a8'; ctx.stroke();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('ROUND ' + round, 640, 96);
  // Special meters.
  bar(ctx, 40, 116, 240, 12, p1.meter / 100, '#4cc9f0', false);
  bar(ctx, 1000, 116, 240, 12, p2.meter / 100, '#4cc9f0', true);
  ctx.fillStyle = '#bfe9ff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(p1.meter >= 100 ? 'SPECIAL READY — R!' : 'SPECIAL ' + Math.floor(p1.meter) + '%', 44, 146);
  ctx.textAlign = 'right';
  ctx.fillText(p2.meter >= 100 ? "SPECIAL READY — ' !" : 'SPECIAL ' + Math.floor(p2.meter) + '%', 1236, 146);
}

// Faint ground arc showing a fighter's kick reach, so every move's range is
// visible on screen even between attacks.
export function drawRangeArc(ctx, f) {
  const reach = f.rangeArc();
  if (!reach) return;
  const x0 = f.frontX;
  const x1 = x0 + f.facing * reach;
  ctx.strokeStyle = f.id === 'heron' ? 'rgba(255,176,58,0.55)' : 'rgba(255,90,60,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(x0, f.y - 4);
  ctx.lineTo(x1, f.y - 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(x1, f.y - 4, 6, 0, Math.PI * 2);
  ctx.fillStyle = ctx.strokeStyle;
  ctx.fill();
  // Live strike zone, solid and bright while a blow is active.
  const z = f.strikeZone();
  if (z) {
    ctx.fillStyle = 'rgba(255,240,120,0.75)';
    ctx.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
  }
}

function drawHeron(ctx, f) {
  const x = f.x, y = f.y, dir = f.facing;
  const bob = f.state === 'walk' ? Math.sin(Date.now() / 90) * 4 : 0;
  const flash = f.flash > 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(dir, 1);
  // Long legs.
  ctx.strokeStyle = flash ? '#fff' : '#2e2e2e';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-8, -58); ctx.lineTo(-12, 0); ctx.moveTo(10, -58); ctx.lineTo(14, 0); ctx.stroke();
  // Body: tall pale heron, blue-grey wings.
  ctx.fillStyle = flash ? '#fff' : f.color;
  ctx.beginPath(); ctx.ellipse(0, -96, 30, 44, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : f.dark;
  ctx.beginPath(); ctx.ellipse(-6, -92, 20, 34, 0.5, 0, Math.PI * 2); ctx.fill();
  // Wing: raised while attacking, folded otherwise.
  const wingUp = f.state === 'attack';
  ctx.fillStyle = flash ? '#fff' : '#a9c6dd';
  ctx.beginPath();
  if (wingUp) { ctx.moveTo(6, -120); ctx.lineTo(72, -158); ctx.lineTo(60, -96); ctx.closePath(); }
  else { ctx.moveTo(4, -118); ctx.lineTo(52, -86); ctx.lineTo(8, -66); ctx.closePath(); }
  ctx.fill();
  // Long neck + head + beak.
  ctx.strokeStyle = flash ? '#fff' : f.color;
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(14, -132); ctx.quadraticCurveTo(34, -168, 46, -158); ctx.stroke();
  ctx.fillStyle = flash ? '#fff' : f.color;
  ctx.beginPath(); ctx.arc(48, -158, 13, 0, Math.PI * 2); ctx.fill();
  // Beak: the jab weapon.
  ctx.fillStyle = flash ? '#fff' : f.accent;
  ctx.beginPath(); ctx.moveTo(58, -162); ctx.lineTo(96, -154); ctx.lineTo(58, -150); ctx.closePath(); ctx.fill();
  // Eye + crest plume.
  ctx.fillStyle = '#101c26';
  ctx.beginPath(); ctx.arc(52, -162, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = flash ? '#fff' : '#101c26';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(40, -168); ctx.lineTo(22, -182); ctx.stroke();
  // Blocking guard.
  if (f.state === 'block') {
    ctx.strokeStyle = 'rgba(76,201,240,0.9)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(52, -100, 46, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = 'rgba(76,201,240,0.25)';
    ctx.beginPath(); ctx.arc(52, -100, 46, -1.2, 1.2); ctx.fill();
  }
  ctx.restore();
}

function drawMonitor(ctx, f) {
  const x = f.x, y = f.y, dir = f.facing;
  const sway = f.state === 'walk' ? Math.sin(Date.now() / 110) * 3 : 0;
  const flash = f.flash > 0;
  ctx.save();
  ctx.translate(x, y + sway);
  ctx.scale(dir, 1);
  // Tail: long, low, the sweep weapon.
  ctx.strokeStyle = flash ? '#fff' : f.dark;
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-30, -34);
  ctx.quadraticCurveTo(-86, -26, -118, f.state === 'attack' && f.attack && f.attack.key === 'sweep' ? -64 : -18);
  ctx.stroke();
  ctx.strokeStyle = flash ? '#fff' : f.accent;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, -34); ctx.quadraticCurveTo(-86, -26, -118, -18); ctx.stroke();
  // Low heavy body.
  ctx.fillStyle = flash ? '#fff' : f.color;
  ctx.beginPath(); ctx.ellipse(0, -52, 52, 34, 0, 0, Math.PI * 2); ctx.fill();
  // Back spikes.
  ctx.fillStyle = flash ? '#fff' : f.dark;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-34 + i * 18, -78); ctx.lineTo(-26 + i * 18, -96); ctx.lineTo(-18 + i * 18, -78);
    ctx.closePath(); ctx.fill();
  }
  // Legs.
  ctx.strokeStyle = flash ? '#fff' : f.dark;
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-28, -28); ctx.lineTo(-32, 0); ctx.moveTo(28, -28); ctx.lineTo(32, 0); ctx.stroke();
  // Neck + head, jaw open while attacking.
  ctx.fillStyle = flash ? '#fff' : f.color;
  ctx.beginPath(); ctx.ellipse(48, -72, 30, 20, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : '#e8f1f8';
  ctx.beginPath(); ctx.moveTo(66, -66); ctx.lineTo(96, -58); ctx.lineTo(66, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#101c26';
  ctx.beginPath(); ctx.arc(56, -80, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = flash ? '#fff' : f.accent;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(30, -88); ctx.quadraticCurveTo(44, -100, 52, -92); ctx.stroke();
  // Claw rake while attacking.
  if (f.state === 'attack') {
    ctx.strokeStyle = flash ? '#fff' : '#fff';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(64 + i * 8, -60 + i * 6); ctx.lineTo(96 + i * 8, -72 + i * 6); ctx.stroke();
    }
  }
  // Blocking guard.
  if (f.state === 'block') {
    ctx.strokeStyle = 'rgba(76,201,240,0.9)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(52, -60, 44, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = 'rgba(76,201,240,0.25)';
    ctx.beginPath(); ctx.arc(52, -60, 44, -1.2, 1.2); ctx.fill();
  }
  ctx.restore();
}

export function drawFighter(ctx, f) {
  // Soft shadow on the water.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(f.x, ARENA.groundY + 8, f.w * 0.7, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (f.state === 'ko') {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.facing * 1.35);
    ctx.translate(-f.x, -f.y);
    if (f.id === 'heron') drawHeron(ctx, f); else drawMonitor(ctx, f);
    ctx.restore();
    return;
  }
  if (f.id === 'heron') drawHeron(ctx, f); else drawMonitor(ctx, f);
}

export function drawTitle(ctx, tick) {
  ctx.fillStyle = 'rgba(8,18,28,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('TWO-PLAYER FIGHTING  •  BEST OF 3 ROUNDS  •  60 SECONDS', 640, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('MONSOON DUEL', 640, 260);
  ctx.fillStyle = '#7ed9ff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('HERON  vs  MONITOR', 640, 316);
  ctx.fillStyle = '#e8f1f8';
  ctx.font = '26px sans-serif';
  ctx.fillText('Sari the grey heron meets Biawak the monitor lizard', 640, 356);
  ctx.fillText('on a flooded rice terrace at dusk — first to two rounds wins.', 640, 392);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffb03a';
  ctx.fillText('P1 — A/D move · W jump · S block · F jab · G kick · H sweep · R special', 640, 470);
  ctx.fillStyle = '#ff8a70';
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · K jab · L kick · ; sweep · \' special', 640, 504);
  if (Math.floor(tick / 30) % 2 === 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('PRESS ANY KEY TO FIGHT', 640, 580);
  }
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '20px sans-serif';
  ctx.fillText('CPU demo plays behind this screen — watch the range arcs under each fighter.', 640, 636);
}

export function drawCenterBanner(ctx, text, sub) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8,18,28,0.45)';
  ctx.fillRect(0, 250, 1280, 150);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText(text, 640, 340);
  if (sub) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(sub, 640, 384);
  }
}

export function drawWinner(ctx, winner, loser) {
  ctx.fillStyle = 'rgba(8,18,28,0.58)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 110px sans-serif';
  ctx.fillText('K.O.!', 640, 240);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(winner.name + ' WINS', 640, 330);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '30px sans-serif';
  ctx.fillText(winner.epithet + ' takes the terrace — ' + winner.roundsWon + ' rounds to ' + loser.roundsWon, 640, 384);
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '24px sans-serif';
  ctx.fillText('Press ENTER for a rematch', 640, 470);
}

export function drawControlsFooter(ctx) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8,18,28,0.6)';
  ctx.fillRect(0, 684, 1280, 36);
  ctx.fillStyle = '#cfe3ef';
  ctx.font = '17px sans-serif';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H sweep · R special      P2: Arrows move/jump/block · K jab · L kick · ; sweep · \' special      Enter: rematch', 640, 707);
}
