import type { Point } from "./starForms";

export const PALETTE = [
  "77,138,255",
  "141,93,255",
  "245,115,255",
  "255,176,210",
  "255,247,255",
  "88,234,255",
];
const STAR_PATH =
  "M0 -.98 C-.04 -.24 -.24 -.04 -.98 0 C-.24 .04 -.04 .24 0 .98 C.04 .24 .24 .04 .98 0 C.24 -.04 .04 -.24 0 -.98Z";

export function starSampler(mask: CanvasRenderingContext2D, random: () => number) {
  const star = new Path2D(STAR_PATH);

  return function starPoint(): Point {
    let x: number;
    let y: number;
    // The four curves lie inside the diamond joining their tips.
    do {
      x = random() * 1.96 - 0.98;
      y = random() * 1.96 - 0.98;
    } while (Math.abs(x) + Math.abs(y) > 0.98 || !mask.isPointInPath(star, x, y));
    const depth = Math.max(0, 1 - Math.hypot(x, y)) * 0.14 + 0.05;
    return [x, y, (random() < 0.72 ? depth : -depth) + (random() + random() + random() - 1.5) * 0.08];
  };
}

export function createSprite(color: string, bright: boolean) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 24;
  const context = sprite.getContext("2d");
  if (!context) return sprite;
  const gradient = context.createRadialGradient(12, 12, 0, 12, 12, 12);
  gradient.addColorStop(0, `rgba(${color},1)`);
  gradient.addColorStop(0.25, `rgba(${color},.9)`);
  gradient.addColorStop(0.52, `rgba(${color},${bright ? 0.26 : 0.1})`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 24, 24);
  return sprite;
}
