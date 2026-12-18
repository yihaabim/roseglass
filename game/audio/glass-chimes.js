// Sound, made on the spot with WebAudio (no files): glass chimes for a set pane, a crash of noise for a
// shatter, a soft bell when the sun scores, a tick per dealt card and a rising peal for a win. M mutes.
let ac = null;
let muted = false;

function ctx() {
  if (muted) return null;
  if (!ac) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
  const a = ctx();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const SUIT_NOTE = { ruby: 659.25, cobalt: 523.25, amber: 783.99, verdant: 587.33 };

export function chimeSet(suit) {
  const f = SUIT_NOTE[suit] || 600;
  tone(f, 0.9, 'sine', 0.1);
  tone(f * 2.01, 0.6, 'triangle', 0.04, 0.01);
}

export function crashShatter() {
  const a = ctx();
  if (!a) return;
  const len = Math.floor(a.sampleRate * 0.5);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  let s = 17;
  for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = ((s / 2147483647) * 2 - 1) * Math.pow(1 - i / len, 3); }
  const src = a.createBufferSource();
  src.buffer = buf;
  const hp = a.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 2200;
  const g = a.createGain();
  g.gain.value = 0.25;
  src.connect(hp).connect(g).connect(a.destination);
  src.start();
  for (let k = 0; k < 5; k++) tone(1800 + k * 470, 0.25, 'triangle', 0.03, k * 0.03);
}

export function bellSun() {
  tone(392, 1.4, 'sine', 0.09);
  tone(588, 1.2, 'sine', 0.05, 0.02);
}

export function tickDeal() {
  tone(1400, 0.06, 'square', 0.02);
}

export function pealWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => tone(f, 1.2, 'sine', 0.08, k * 0.12));
}

export function tollLoss() {
  [392, 349.23, 293.66].forEach((f, k) => tone(f, 1.3, 'triangle', 0.07, k * 0.25));
}
