const preference = "aetheria.paperMuted";
let muted = false;
let audio: AudioContext | undefined;
let noise: AudioBuffer | undefined;
let output: GainNode | undefined;

export function readPaperMuted() {
  try {
    muted = localStorage.getItem(preference) === "true";
  } catch {
    // Storage may be blocked. Keep the in-memory choice for this tab.
  }
  return muted;
}

export function releasePaperAudio() {
  void audio?.close().catch((error) => console.warn("Closing paper audio", error));
  audio = undefined;
  noise = undefined;
  output = undefined;
}

export function setPaperMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(preference, String(value));
  } catch {
    // The toggle still works without persistent storage.
  }
  if (value) releasePaperAudio();
  else preparePaperAudio(true);
}

export function preparePaperAudio(gesture = false) {
  if (muted || !window.AudioContext) return;
  try {
    const ctx = audio ??= new AudioContext();
    if (gesture && ctx.state !== "running") {
      void ctx.resume().catch((error) => console.warn("Resuming paper audio", error));
    }
    return ctx;
  } catch (error) {
    console.warn("Could not start paper audio", error);
  }
}

// Fade the previous gesture, including any delayed landing, on interruption.
export function stopPaperSound() {
  if (!output) return;
  const now = output.context.currentTime;
  output.gain.setValueAtTime(1, now);
  output.gain.linearRampToValueAtTime(0, now + 0.008);
  output = undefined;
}

function channel(ctx: AudioContext) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  if (!output) {
    output = ctx.createGain();
    output.connect(ctx.destination);
  }
  return { buffer: noise, bus: output };
}

// Sweep a band of noise as pressure changes along a stroke or fold.
function sweep(ctx: AudioContext, delay: number, duration: number,
               from: number, to: number, volume: number, resonance = 1.4) {
  const { buffer, bus } = channel(ctx);
  const start = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = resonance;
  const pitch = 0.93 + Math.random() * 0.14;
  filter.frequency.setValueAtTime(from * pitch, start);
  filter.frequency.exponentialRampToValueAtTime(to * pitch, start + duration);
  const gain = ctx.createGain();
  const pressure = new Float32Array(Math.ceil(duration * 320));
  for (let i = 1; i < pressure.length - 1; i++) {
    const t = i / (pressure.length - 1);
    pressure[i] = volume * Math.sin(Math.PI * Math.sqrt(t)) * (0.45 + Math.random() * 0.55);
  }
  gain.gain.setValueCurveAtTime(pressure, start, duration);
  source.connect(filter).connect(gain).connect(bus);
  source.start(start, Math.random() * (buffer.duration - duration), duration);
}

// Group simultaneous canvas marks into one pencil with a grainy tip and
// a quieter wooden resonance. Never queue strokes behind an autoplay block.
export function createPencil() {
  let next = 0;
  let forward = true;
  return (weight: number, remainingMs: number) => {
    const ctx = audio;
    if (!ctx || ctx.state !== "running" || document.hidden || !weight ||
        ctx.currentTime < next || remainingMs < 25) return;
    const length = Math.min(remainingMs / 1000, 0.055 + Math.random() * 0.075);
    const pressure = 0.055 + 0.055 * Math.min(1, weight / 12);
    sweep(ctx, 0, length, forward ? 2450 : 4700, forward ? 4800 : 2200, pressure);
    sweep(ctx, 0, length, 960, 1150, pressure * 0.85, 5);
    next = ctx.currentTime + length + Math.random() * 0.026;
    forward = !forward;
  };
}

type Motion = "turn" | "expand" | "return" | "menuOpen" | "menuClose";

export function playPaperSound(effect: Motion, durationMs: number) {
  if (document.hidden) return;
  const ctx = preparePaperAudio(true);
  if (!ctx) return;
  stopPaperSound();
  const d = durationMs / 1000;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    sweep(ctx, 0, 0.065, 1200, 410, 0.11);
  } else if (effect === "turn") {
    // Lift, flick across the midpoint, then settle on the next sheet.
    sweep(ctx, 0, d * 0.72, 420, 1650, 0.15);
    sweep(ctx, d * 0.34, d * 0.56, 3700, 850, 0.068);
    sweep(ctx, d * 0.83, d * 0.17, 760, 180, 0.22);
  } else if (effect === "expand" || effect === "return") {
    const opening = effect === "expand";
    sweep(ctx, d * 0.08, d * 0.84, opening ? 520 : 1350, opening ? 1350 : 520, 0.115);
    sweep(ctx, d * 0.22, d * 0.48, 1750, 2450, 0.035);
  } else {
    const opening = effect === "menuOpen";
    sweep(ctx, 0, d * 0.78, opening ? 890 : 2100, opening ? 2100 : 890, 0.062);
  }
}
