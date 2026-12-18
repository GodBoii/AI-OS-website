import { assembling, pagePoints } from "./introTargets";
import { createSprite, PALETTE, starSampler } from "./starParticles";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function createStarIntro(canvas: HTMLCanvasElement, page: HTMLElement) {
  const ctx = canvas.getContext("2d");
  const scene = page.querySelector<HTMLCanvasElement>("canvas[data-glass-backdrop]");
  if (!ctx || !scene || typeof Path2D === "undefined") return null;

  let w = 0;
  let h = 0;
  const hero = { points: new Array<{ x: number; y: number }>(), opacity: 0 };
  assembling.set(scene, hero);
  page.dataset.assembling = "";

  const sample = starSampler(ctx, Math.random);
  const sprites = PALETTE.map(color => createSprite(color, true));
  const count = canvas.clientWidth < 700 ? 2600 : 4800;
  const particles = Array.from({ length: count }, () => {
    const [x, y, z] = sample();
    return {
      x, y, z,
      startX: (Math.random() - 0.5) * 1.12,
      startY: (Math.random() - 0.5) * 1.12,
      driftX: (Math.random() - 0.5) * 1.06,
      driftY: (Math.random() - 0.5) * 1.06,
      phase: Math.random(),
      size: 2 + Math.random() ** 3 * 4,
      sprite: sprites[Math.floor(Math.random() * sprites.length)],
    };
  });

  let dropAt: number | undefined;
  let labels: ReturnType<typeof pagePoints> | undefined;
  let offset = 0;
  const draw = (ms: number, ready: boolean) => {
    const resized = w !== canvas.clientWidth || h !== canvas.clientHeight;
    if (resized) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return true;
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2000000 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    if (dropAt === undefined && ms >= 1210 && (ready || ms >= 1750)) {
      dropAt = ms;
    }
    if (dropAt !== undefined && (resized || !labels)) {
      labels = pagePoints(page, w, h, Math.floor(count * 0.64));
      offset = scene.getBoundingClientRect().top;
    }
    const elapsed = ms - (dropAt ?? ms);
    const fall = smooth(elapsed / 540);
    const reveal = smooth((elapsed - 1960) / 360);
    hero.opacity = reveal;
    if (reveal > 0) page.style.setProperty("--arrival", String(reveal));
    const radius = Math.min(w * 0.41, h * 0.29, 280);
    const rotation = 0.12 * Math.sin(ms / 430);
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const loose = 1 - smooth((ms - p.phase * 320) / 830);
      const scatter = smooth((elapsed - 230 - p.phase * 370) / 670);
      const settle = smooth((elapsed - 855 - p.phase * 260) / 760);
      const angle = loose * (1 - loose) * 2 + rotation;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const x = (p.x * cos - p.y * sin) * radius;
      const y = (p.x * sin + p.y * cos) * radius + h * (fall * 0.17 - 0.055);
      let px = x + (p.startX * w - x) * loose;
      let py = y + (p.startY * h - y) * loose;
      const arc = scatter * (1 - scatter) * (0.6 + p.z);
      px += (p.driftX * w - px) * scatter - p.driftY * h * arc;
      py += (p.driftY * h - py) * scatter + p.driftX * w * arc;
      px += w / 2;
      py += h / 2;

      const label = labels?.points[i];
      const target = label ?? (labels && hero.points.length ? hero.points[(i - labels.points.length) % hero.points.length] : undefined);
      if (target && settle) {
        px += (target.x - px) * settle;
        py += (target.y + (label ? 0 : offset) - py) * settle;
      }
      const ink = label ? settle : 0;
      const size = p.size * (w < 700 ? 0.78 : 1) * (1 - ink) + ink * 3.75;
      ctx.globalAlpha = (0.42 + p.z * 0.6 + ink * 0.4) * (1 - reveal);
      ctx.drawImage(ink > 0.72 ? sprites[4] : p.sprite, px - size / 2, py - size / 2, size, size);
    }
    if (labels && elapsed > 1650) {
      ctx.globalAlpha = smooth((elapsed - 1650) / 220) * (1 - reveal);
      ctx.drawImage(labels.mask, 0, 0);
    }
    return reveal === 1;
  }

  return {
    draw,
    dispose() {
      assembling.delete(scene);
      delete page.dataset.assembling;
      page.style.removeProperty("--arrival");
    },
  };
}
