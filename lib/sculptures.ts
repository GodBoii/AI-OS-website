import type { Point } from "./starForms";

const { sin, cos, sqrt, pow, abs, PI } = Math;
const turn = 2 * PI;
type Sample = (u: number, v: number, w: number, i: number) => Point;

// A canopy of six generations. A branch starts at its parent's exact tip.
function growTree(): Sample {
  const limbs: { base: Point; tip: Point; end: number; radius: number }[] = [];
  let total = 0;
  function grow(
    base: Point,
    angle: number,
    length: number,
    level: number,
    seed: number,
  ) {
    const tip: Point = [
      base[0] + sin(angle) * length,
      base[1] - cos(angle) * length,
      base[2] + sin(seed * 47) * length * 0.35,
    ];
    total += length * (1 + level * 0.4);
    limbs.push({
      base,
      tip,
      end: total,
      radius: 0.004 + 0.032 * pow(level / 6, 2),
    });
    if (!level) return;
    grow(
      tip,
      angle * 0.85 - 0.54 + sin(seed * 5) * 0.23,
      length * 0.735,
      level - 1,
      seed * 2,
    );
    grow(
      tip,
      angle * 0.85 + 0.55 + cos(seed * 3) * 0.23,
      length * 0.75,
      level - 1,
      seed * 2 + 1,
    );
  }
  grow([0, 0.83, 0], -0.035, 0.58, 6, 1);
  const minY = Math.min(...limbs.map((l) => l.tip[1]));
  const reach = Math.max(...limbs.map((l) => abs(l.tip[0])));
  const scale = Math.min(0.86 / reach, 1.67 / (0.83 - minY));
  return (u, v, w) => {
    const limb = limbs.find((l) => l.end >= u * total) ?? limbs[0];
    const { base, tip, radius } = limb;
    const r = radius + (radius < 0.007 && w > 0.55 ? 0.052 : 0);
    return [
      scale * (base[0] + v * (tip[0] - base[0])) + r * cos(turn * w),
      scale * (base[1] + v * (tip[1] - base[1]) - (minY + 0.83) / 2) +
        r * sin(turn * w),
      scale * (base[2] + v * (tip[2] - base[2])),
    ];
  };
}

const octopus: Sample = (u, v, w, i) => {
  const a = turn * u;
  if (i % 10 < 4) {
    const y = v * 2 - 1,
      r = sqrt(1 - y * y) * (0.36 - 0.055 * y);
    const x = cos(a) * r;
    if (abs(abs(x) - 0.155) < 0.07 && abs(y - 0.31) < 0.18)
      return [
        Math.sign(x) * 0.155 + 0.067 * cos(turn * w),
        -0.285 + 0.075 * sin(turn * w),
        0.27,
      ];
    return [x, -0.405 + 0.417 * y, sin(a) * r * 0.7];
  }
  const arm = Math.floor(i / 10) % 8,
    side = arm < 4 ? -1 : 1,
    k = arm % 4;
  const reach = 0.13 + 0.21 * k;
  const bend = 1 - (1 - u) ** 2;
  const r = (1 - u) * 0.052 + 0.007;
  const curl = u * (7.1 + 0.35 * k);
  const x =
    0.04 + 0.055 * k + (reach - 0.055 * k) * bend + 0.085 * u * sin(curl);
  const y =
    -0.12 + (0.83 - 0.16 * k) * u + 0.12 * u * cos(curl) - 0.09 * k * u ** 3;
  return [
    side * x + r * cos(turn * v),
    y + r * sin(turn * v),
    0.09 * cos(curl + k) + 0.04 * (w - 0.5),
  ];
};
const eye: Sample = (u, v, w, i) => {
  const a = turn * u;
  if (i % 10 < 5) {
    const r = 0.168 + 0.245 * (i % 5 === 0 ? 1 : v);
    const spoke = (Math.round(u * 93) / 93) * turn + 0.09 * v;
    return [r * cos(spoke), r * sin(spoke), 0.14 + 0.14 * (1 - v)];
  }
  const x = u * 2 - 1;
  const lid = 0.475 * (1 - pow(abs(x), 1.85));
  if (i % 10 === 9) {
    const lash = Math.round(x * 8) / 8;
    return [
      lash * (0.94 + 0.12 * v),
      -0.475 * (1 - lash * lash) - (0.1 + 0.16 * (1 - abs(lash))) * v,
      0,
    ];
  }
  return [0.94 * x, (i % 2 ? 1 : -1) * (lid + 0.038 * (v - 0.5)), 0.07 * w];
};

const bloom: Sample = (u, v, w, i) => {
  const layer = i % 3,
    petal = Math.floor(i / 3) % 9;
  const angle = (turn * (petal + layer * 0.45)) / 9;
  const length = 0.93 - 0.205 * layer;
  const r = 0.06 + u * length;
  const arc =
    0.207 * sin(PI * u) ** 0.88 * (w < 0.81 ? Math.sign(v - 0.5) : 2 * v - 1);
  return [
    r * cos(angle) - arc * sin(angle),
    r * sin(angle) + arc * cos(angle),
    layer * 0.14 + 0.2 * sin(u * PI) - 0.12 * u,
  ];
};

const hypercube: Sample = (u, v, w, i) => {
  // Each of the 32 edges connects corners differing in one bit.
  const edge = i % 32,
    axis = edge >> 3,
    corner = edge % 8;
  const signs = [corner & 1 ? 1 : -1, corner & 2 ? 1 : -1, corner & 4 ? 1 : -1];
  signs.splice(axis, 0, 2 * u - 1);
  const [x, y, z, h] = signs;
  const r = 0.419 + 0.147 * h;
  return [
    r * (0.92 * x - 0.38 * z) + 0.022 * (v - 0.5),
    r * (0.93 * y + 0.29 * z + 0.12 * x) + 0.022 * (w - 0.5),
    r * (0.91 * z + 0.34 * x - 0.3 * y),
  ];
};

const mushroom: Sample = (u, v, w, i) => {
  const angle = u * turn;
  if (i % 10 < 3) {
    const r = 0.09 + 0.13 * (v - 0.35) ** 2 + 0.028 * sin(8 * angle);
    return [
      0.12 * sin(5 * v) + r * cos(angle),
      0.86 * v - 0.06,
      r * sin(angle),
    ];
  }
  if (i % 10 < 6) {
    const gill = (turn * Math.floor(u * 42)) / 42;
    const r = 0.12 + 0.7 * v;
    return [
      r * cos(gill),
      -0.1 + 0.128 * sin(gill) * r + 0.06 * cos(v * PI),
      r * sin(gill),
    ];
  }
  const r = 0.83 * sqrt(v),
    height = pow(1 - v, 0.68);
  return [
    r * cos(angle),
    -0.15 - 0.67 * height + 0.035 * sin(7 * angle) * v + 0.018 * w,
    r * sin(angle),
  ];
};

const saucer: Sample = (u, v, w, i) => {
  const a = turn * u;
  if (i % 10 < 2) {
    const r = 0.37 * sqrt(1 - v * v);
    return [r * cos(a), -0.38 - 0.38 * v + 0.1 * r * sin(a), r * sin(a)];
  }
  if (i % 10 < 7) {
    const r = i % 10 === 6 ? 0.88 : 0.25 + 0.64 * sqrt(v);
    return [
      r * cos(a),
      -0.49 + 0.21 * r + 0.2 * r * sin(a) + 0.025 * w,
      r * sin(a),
    ];
  }
  if (i % 10 === 7) {
    const lamp = (Math.floor(14 * u) * turn) / 14;
    return [
      0.76 * cos(lamp) + 0.04 * cos(v * turn),
      -0.215 + 0.15 * sin(lamp) + 0.04 * sin(v * turn),
      0.76 * sin(lamp),
    ];
  }
  const r = (0.13 + 0.37 * v) * (w < 0.7 ? 1 : w);
  return [r * cos(a), -0.18 + 1.01 * v + 0.12 * r * sin(a), r * sin(a)];
};

const crescent: Sample = (u, v, w, i) => {
  if (i % 6 === 0) {
    const star = i % 18;
    const r = 0.19 * pow(w, 2);
    return [
      (star === 0 ? 0.31 : star === 6 ? 0.69 : 0.44) +
        r * cos((turn * Math.floor(4 * u)) / 4),
      (star === 0 ? -0.31 : star === 6 ? 0.05 : 0.32) +
        r * sin((turn * Math.floor(4 * u)) / 4),
      0.05 * v,
    ];
  }
  const a = (u - 0.5) * PI,
    y = 0.84 * sin(a),
    outer = -0.13 - 0.73 * cos(a),
    inner = 0.38 - 0.81 * sqrt(1 - 0.97 * sin(a) ** 2);
  const x = outer * (1 - v) + inner * v;
  return [
    x + 0.16 * abs(sin(a)),
    y,
    0.34 * sin(PI * v) * cos(a) * (w > 0.5 ? 1 : -1),
  ];
};

const manta: Sample = (u, v, w, i) => {
  if (i % 10 === 0)
    return [
      0.15 * sin(6 * u) * u + 0.015 * (w - 0.5),
      0.17 + 0.79 * u,
      0.12 * cos(5 * u),
    ];
  const x = u * 2 - 1,
    spread = abs(x);
  const span = 0.92 * (1 - spread) ** 1.45;
  const ridge = 0.1 - 0.48 * spread - 0.4 * span;
  const s = w < 0.3 ? Math.round(v) : v;
  return [
    x,
    ridge + span * (s - 0.26),
    0.28 * sin(s * PI) * (1 - spread) + 0.09 * cos(spread * 8),
  ];
};

const vortex: Sample = (u, v, w, i) => {
  const arm = i % 7;
  const angle = turn * (arm / 7 + 0.61 * u);
  const radius = 0.07 + 0.84 * u;
  const side = 0.11 * (v - 0.5) * sin(u * PI);
  return [
    radius * cos(angle) - side * sin(angle),
    radius * sin(angle) + side * cos(angle),
    0.42 * cos(PI * u) + 0.18 * sin(turn * w) * u,
  ];
};

export const sculptures = {
  "Velvet octopus": octopus,
  "Electric bloom": bloom,
  Tesseract: hypercube,
  "Midnight forest": growTree(),
  "Clockwork eye": eye,
  "Flying saucer": saucer,
  "Lunar sparks": crescent,
  "Glass mushroom": mushroom,
  "Sky manta": manta,
  "Sevenfold vortex": vortex,
} satisfies Record<string, Sample>;
