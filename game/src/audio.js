// MONSOON DUEL — sound. One file, one job: tiny WebAudio effects, built
// from oscillators only. No audio files, no network, and silence until the
// first key press (browsers demand a gesture before sound starts).

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function blip(freq, dur, type, vol, slide) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur);
}

export function playHit(hard) {
  blip(hard ? 160 : 220, 0.12, 'square', 0.16, -110);
  blip(90, 0.1, 'sawtooth', 0.1, -40);
}

export function playBlock() { blip(520, 0.06, 'triangle', 0.1, 0); }
export function playSwing() { blip(700, 0.08, 'sine', 0.05, -380); }
export function playKo() {
  blip(220, 0.5, 'sawtooth', 0.2, -180);
  blip(110, 0.6, 'square', 0.14, -70);
}
export function playRound() { blip(440, 0.14, 'triangle', 0.14, 220); }
