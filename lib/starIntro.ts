import { createSprite, PALETTE, starSampler } from "./starParticles";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function createStarIntro(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof Path2D === "undefined") return null;

  const sample = starSampler(ctx, Math.random);
  const sprites = PALETTE.map(color => createSprite(color, true));
  const compact = canvas.clientWidth < 700;
  const particles = Array.from({ length: compact ? 1800 : 3600 }, () => {
    const [x, y, z] = sample();
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.12 + Math.random() ** 1.4;
    return {
      x, y, z,
      startX: Math.random() - 0.5,
      startY: Math.random() - 0.5,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      phase: Math.random(),
      size: 2 + Math.random() ** 3 * 6,
      sprite: sprites[Math.floor(Math.random() * sprites.length)],
    };
  });

  const paper = getComputedStyle(canvas).getPropertyValue("--paper").trim();
  let dropAt: number | undefined;

  return function draw(ms: number, ready: boolean) {
    if (dropAt === undefined && ms >= 1330 && (ready || ms >= 2100)) dropAt = ms;
    const sinceDrop = ms - (dropAt ?? ms);
    const fall = clamp(sinceDrop / 460) ** 2;
    const burst = clamp((sinceDrop - 460) / 910);
    const spread = easeOut(burst);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return true;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2000000 / (w * h)));
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h * (0.45 + 0.31 * fall);
    const reach = Math.hypot(cx, h * 0.76);
    const radius = Math.min(w * 0.39, h * 0.26, 270) * (1 - 0.83 * fall ** 3);

    // Open the backdrop from the impact point, just behind the fastest sparks.
    ctx.fillStyle = paper;
    if (burst > 0) {
      const wave = reach * (1 - (1 - burst) ** 1.65) * 1.65;
      const veil = ctx.createRadialGradient(cx, cy, 0, cx, cy, wave);
      veil.addColorStop(0.62, "transparent");
      veil.addColorStop(1, paper);
      ctx.fillStyle = veil;
    }
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const flash = (1 - clamp(burst * 2)) * fall;
    const glow = radius * 3 + flash * reach * 0.65;
    ctx.globalAlpha = 0.14 * clamp(ms / 950) + flash * 0.65;
    ctx.drawImage(sprites[1], cx - glow / 2, cy - glow / 2, glow, glow);

    for (const p of particles) {
      const t = clamp((ms - 60 - p.phase * 370) / 860);
      const loose = 1 - t * t * (3 - 2 * t);
      const turn = loose * (1 - loose) * (2.2 + p.z) + 0.12 * Math.sin(ms / 430) + fall * 0.36;
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      const x = p.x * radius * (1 - loose) + p.startX * (w + h * 0.22) * loose;
      const y = p.y * radius * (1 - loose) + p.startY * (h * 1.12 + w * 0.22) * loose;
      const px = cx + x * cos - y * sin + p.dx * spread * reach;
      const py = cy + x * sin + y * cos + p.dy * spread * reach;
      const size = p.size * (compact ? 0.78 : 1) * (1 + flash);
      ctx.globalAlpha = clamp(0.52 + p.z + 0.16 * Math.sin(ms / 180 + p.phase * 20)) * (1 - burst);
      ctx.drawImage(p.sprite, px - size / 2, py - size / 2, size, size);
    }
    return burst === 1;
  };
}
