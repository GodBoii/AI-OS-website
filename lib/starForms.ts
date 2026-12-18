import { sculptures } from "./sculptures";
export type Point = readonly [x: number, y: number, z: number];
export type Stroke = readonly [number, number][];
export const surprises = [
  "Velvet octopus",
  "Electric bloom",
  "Tesseract",
  "Butterfly",
  "Midnight forest",
  "Clockwork eye",
  "Flying saucer",
  "Space cat",
  "Lunar sparks",
  "Glass mushroom",
  "Trefoil",
  "Sky manta",
  "Heart",
  "Sevenfold vortex",
  "Double helix",
] as const;
export type Form = "Star" | (typeof surprises)[number] | { sketch: Stroke[] };

const cat = [
  "  #         #  ",
  "  ##       ##  ",
  "  ###     ###  ",
  " ############# ",
  " ############# ",
  " ###  ###  ### ",
  " ###  ###  ### ",
  " ############# ",
  "## ###   ### ##",
  "  ###########  ",
  "## ######### ##",
  "    #######    ",
];
const pixels = cat.flatMap((row, y) =>
  Array.from(row, (value, x) => ({ x, y, value })).filter(
    (p) => p.value === "#",
  ),
);

function sketchSampler(strokes: Stroke[]) {
  const segments: {
    a: number;
    b: number;
    x: number;
    y: number;
    start: number;
    span: number;
  }[] = [];
  let length = 0;
  let left = 1,
    right = 0,
    top = 1,
    bottom = 0;
  for (const stroke of strokes) {
    for (let i = 0; i < stroke.length; i++) {
      const [x, y] = stroke[i];
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      const [a, b] = stroke[Math.max(0, i - 1)];
      const span = Math.hypot(x - a, y - b) || 0.002;
      segments.push({ a, b, x, y, start: length, span });
      length += span;
    }
  }
  const scale = 1.55 / Math.max(0.1, right - left, bottom - top);
  return (u: number): Point => {
    let lo = 0,
      hi = segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (segments[mid].start <= u * length) lo = mid;
      else hi = mid - 1;
    }
    const { a, b, x, y, start, span } = segments[lo];
    const mix = (u * length - start) / span;
    return [
      (a + (x - a) * mix - (left + right) / 2) * scale,
      (b + (y - b) * mix - (top + bottom) / 2) * scale,
      0,
    ];
  };
}

export function makeForm(
  form: Form,
  particles: readonly {
    points: readonly Point[];
    phase: number;
    depth: number;
    size: number;
  }[],
): Point[] {
  const trace = typeof form === "object" ? sketchSampler(form.sketch) : null;
  return particles.map(({ points, phase: u, depth: v, size: w }, i): Point => {
    const t = u * Math.PI * 2;
    const jitter = () => (Math.random() + Math.random() - 1) * 0.046;
    if (trace) {
      const [x, y] = trace(u);
      return [x + jitter(), y + jitter(), jitter() * 2];
    }
    switch (form) {
      case "Space cat": {
        const pixel = pixels[i % pixels.length];
        return [
          (pixel.x - 7 + (u - 0.5) * 0.86) * 0.115,
          (pixel.y - 5.5 + (v - 0.5) * 0.86) * 0.115,
          (w - 0.5) * 0.14,
        ];
      }
      case "Trefoil": {
        const r = 0.12 * Math.sqrt(w),
          a = v * Math.PI * 2;
        return [
          (0.99 * Math.sin(t) + 2 * Math.sin(2 * t)) * 0.285 + r * Math.cos(a),
          (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.285 + 0.09 + r * Math.sin(a),
          -0.42 * Math.sin(3 * t) + jitter(),
        ];
      }
      case "Butterfly": {
        const a = 12 * t;
        const r =
          (Math.exp(Math.cos(a)) -
            2 * Math.cos(4 * a) -
            Math.sin(a / 12) ** 5) *
          0.224;
        return [
          Math.sin(a) * r + jitter(),
          0.14 - Math.cos(a) * r + jitter(),
          Math.abs(Math.sin(a) * r) * 0.32,
        ];
      }
      case "Heart": {
        const r = 0.052 * (0.92 + 0.08 * w);
        return [
          r * 16 * Math.sin(t) ** 3,
          -0.09 -
            r *
              (13 * Math.cos(t) -
                5 * Math.cos(2 * t) -
                2 * Math.cos(3 * t) -
                Math.cos(4 * t)),
          0.24 * Math.sin(v * Math.PI * 2) * Math.sin(t),
        ];
      }
      case "Double helix": {
        const y = i % 3 ? u : Math.round(u * 23) / 23;
        const a = y * 9.9,
          r = i % 3 ? (i % 2 ? -0.42 : 0.42) : (v - 0.5) * 0.84;
        return [
          Math.cos(a) * r + jitter() + (y - 0.5) * 0.52,
          1.6 * (y - 0.5) + jitter(),
          Math.sin(a) * r,
        ];
      }
      default:
        return typeof form === "string" && form !== "Star"
          ? sculptures[form](u, v, w, i)
          : points[0];
    }
  });
}
