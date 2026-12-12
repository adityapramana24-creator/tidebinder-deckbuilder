// Procedural WebAudio: waves, card snaps, hits and a shanty loop. No files.
let ctx = null, master = null, shantyTimer = null;
export function initAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.32; master.connect(ctx.destination);
    startWaves(); startShanty();
  } catch (e) { /* audio is optional */ }
}
function tone(freq, dur, type = "sine", vol = 0.2, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + dur);
}
function noise(dur, vol = 0.15, freq = 800) {
  if (!ctx) return;
  const len = ctx.sampleRate * dur;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start();
}
function startWaves() {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.16;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.14;
  const lfoG = ctx.createGain(); lfoG.gain.value = 0.07;
  lfo.connect(lfoG); lfoG.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
}
const SHANTY = [262, 330, 392, 330, 294, 349, 440, 349, 262, 330, 392, 523, 494, 392, 330, 294];
function startShanty() {
  let i = 0;
  const step = () => { tone(SHANTY[i % SHANTY.length], 0.42, "triangle", 0.055); i++; };
  step();
  shantyTimer = setInterval(step, 460);
}
export const sfx = {
  card: () => { noise(0.12, 0.12, 1800); tone(660, 0.1, "triangle", 0.08, 220); },
  hit: () => { noise(0.18, 0.22, 500); tone(120, 0.22, "sawtooth", 0.12, -60); },
  block: () => tone(220, 0.16, "square", 0.07, 80),
  hurt: () => tone(180, 0.3, "sawtooth", 0.14, -90),
  coin: () => { tone(988, 0.09, "square", 0.06); setTimeout(() => tone(1319, 0.14, "square", 0.06), 70); },
  tide: () => noise(0.7, 0.14, 650),
  win: () => [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.12), i * 140)),
  lose: () => [330, 262, 196, 131].forEach((f, i) => setTimeout(() => tone(f, 0.5, "triangle", 0.12), i * 200)),
  click: () => tone(520, 0.06, "triangle", 0.06),
};
