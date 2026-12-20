const preference = "aetheria.paperMuted";
let muted = false;
let audio: AudioContext | undefined;
let noise: AudioBuffer | undefined;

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
}

export function setPaperMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(preference, String(value));
  } catch {
    // The toggle still works without persistent storage.
  }
  if (value) releasePaperAudio();
  else playPaperSound("sketch");
}

// Sweep a band of noise as pressure changes along a stroke or fold.
function sweep(ctx: AudioContext, buffer: AudioBuffer, delay: number, duration: number,
               from: number, to: number, volume: number) {
  const start = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.4;
  const pitch = 0.93 + Math.random() * 0.14;
  filter.frequency.setValueAtTime(from * pitch, start);
  filter.frequency.exponentialRampToValueAtTime(to * pitch, start + duration);
  const gain = ctx.createGain();
  const pressure = new Float32Array(Math.ceil(duration * 230));
  for (let i = 1; i < pressure.length - 1; i++) {
    const t = i / (pressure.length - 1);
    pressure[i] = volume * Math.sin(Math.PI * Math.sqrt(t)) * (0.45 + Math.random() * 0.55);
  }
  gain.gain.setValueCurveAtTime(pressure, start, duration);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start, Math.random() * (buffer.duration - duration), duration);
}

export function playPaperSound(effect: "turn" | "fold" | "sketch") {
  if (muted || document.hidden || !window.AudioContext) return;
  try {
    const ctx = audio ??= new AudioContext();
    if (ctx.state !== "running") {
      void ctx.resume().catch((error) => console.warn("Resuming paper audio", error));
    }
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (effect === "sketch") {
      sweep(ctx, noise, 0, 0.13, 2100, 4600, 0.09);
      sweep(ctx, noise, 0.14, 0.09, 3900, 1900, 0.075);
      sweep(ctx, noise, 0.25, 0.16, 2500, 5100, 0.065);
    } else {
      const length = effect === "turn" ? 0.46 : 0.28;
      sweep(ctx, noise, 0, length, 460, 1550, 0.15);
      sweep(ctx, noise, length * 0.25, length * 0.65, 3400, 850, 0.06);
      sweep(ctx, noise, length * 0.76, 0.085, 790, 180, 0.22);
    }
  } catch (error) {
    console.warn("Could not play paper sound", error);
  }
}
