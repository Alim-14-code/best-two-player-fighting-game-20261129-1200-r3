// MONSOON DUEL — the stage. One file, one job: the flooded rice terrace at
// dusk, rain, lightning, ripples and the hit sparks that sell every landing
// blow. Nothing here knows about fighters or rules.

import { ARENA } from './config.js';

export class Stage {
  constructor() {
    this.rain = [];
    for (let i = 0; i < 160; i++) {
      this.rain.push({ x: Math.random() * 1280, y: Math.random() * 720, s: 9 + Math.random() * 9 });
    }
    this.ripples = [];
    this.sparks = [];
    this.flash = 0;
    this.flashTimer = 420;
    this.time = 0;
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 6;
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, life: 14 + Math.random() * 10, color });
    }
    this.ripples.push({ x, y: ARENA.groundY + 26, r: 6, life: 22 });
  }

  update() {
    this.time++;
    for (const d of this.rain) {
      d.y += d.s; d.x -= d.s * 0.22;
      if (d.y > 720) { d.y = -12; d.x = Math.random() * 1400; }
    }
    this.flashTimer--;
    if (this.flashTimer <= 0) { this.flash = 7; this.flashTimer = 380 + Math.random() * 420; }
    if (this.flash > 0) this.flash--;
    for (const s of this.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.35; s.life--; }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const r of this.ripples) { r.r += 3; r.life--; }
    this.ripples = this.ripples.filter((r) => r.life > 0);
  }

  draw(ctx) {
    const t = this.time;
    // Dusk sky over the terrace mountains.
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#1d2f4d');
    sky.addColorStop(0.45, '#4a4a72');
    sky.addColorStop(0.75, '#c96a3b');
    sky.addColorStop(1, '#e8a04c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 620);
    // Low sun behind cloud.
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(1010, 300, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,138,0.25)';
    ctx.beginPath(); ctx.arc(1010, 300, 78, 0, Math.PI * 2); ctx.fill();
    // Mountain ridges.
    ctx.fillStyle = '#2c3d5c';
    ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(180, 250); ctx.lineTo(360, 430); ctx.lineTo(520, 290); ctx.lineTo(720, 430); ctx.lineTo(900, 260); ctx.lineTo(1080, 430); ctx.lineTo(1280, 330); ctx.lineTo(1280, 620); ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22314a';
    ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(240, 380); ctx.lineTo(480, 500); ctx.lineTo(760, 390); ctx.lineTo(1020, 500); ctx.lineTo(1280, 420); ctx.lineTo(1280, 620); ctx.lineTo(0, 620); ctx.closePath(); ctx.fill();
    // Bamboo hut, right side.
    ctx.fillStyle = '#5a3d22';
    ctx.fillRect(1108, 470, 130, 142);
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath(); ctx.moveTo(1092, 478); ctx.lineTo(1173, 420); ctx.lineTo(1254, 478); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(1130, 500, 34, 44);
    ctx.fillRect(1180, 500, 34, 44);
    // Palm silhouettes, left side.
    ctx.strokeStyle = '#1c2a3a'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(96, 612); ctx.quadraticCurveTo(110, 480, 150, 420); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const a = -0.4 - i * 0.45;
      ctx.beginPath(); ctx.moveTo(150, 420);
      ctx.quadraticCurveTo(150 + Math.cos(a) * 70, 420 + Math.sin(a) * 46, 150 + Math.cos(a) * 118, 420 + Math.sin(a) * 78);
      ctx.stroke();
    }
    // Flooded terrace water: the fighting floor.
    const water = ctx.createLinearGradient(0, 612, 0, 720);
    water.addColorStop(0, '#3d6a7a');
    water.addColorStop(1, '#16303e');
    ctx.fillStyle = water;
    ctx.fillRect(0, 612, 1280, 108);
    ctx.strokeStyle = 'rgba(255,220,150,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 612); ctx.lineTo(1280, 612); ctx.stroke();
    // Sun glitter on the water.
    ctx.strokeStyle = 'rgba(255,217,138,0.5)';
    for (let i = 0; i < 7; i++) {
      const x = 880 + i * 52 + Math.sin(t * 0.05 + i) * 8;
      ctx.beginPath(); ctx.moveTo(x, 640 + i * 8); ctx.lineTo(x + 34, 640 + i * 8); ctx.stroke();
    }
    // Ripples from impacts.
    for (const r of this.ripples) {
      ctx.strokeStyle = `rgba(230,245,255,${r.life / 26})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 1.8, r.r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // Rain streaks.
    ctx.strokeStyle = 'rgba(200,220,240,0.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const d of this.rain) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + d.s); }
    ctx.stroke();
    // Hit sparks.
    for (const s of this.sparks) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life / 20);
      ctx.fillRect(s.x - 3, s.y - 3, 6, 6);
    }
    ctx.globalAlpha = 1;
    // Lightning flash.
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(220,235,255,${this.flash / 28})`;
      ctx.fillRect(0, 0, 1280, 720);
    }
  }
}
