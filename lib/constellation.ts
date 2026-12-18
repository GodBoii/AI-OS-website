import { assembling } from "./introTargets";
import { PALETTE, createSprite, starSampler } from "./starParticles";
import { mobileCount, orderPoints, pose, turn, type Pose } from "./morph";
import { makeForm, type Point, type Form } from "./starForms";
type Coordinates = readonly [x: number, y: number];
type Segment = {
  from: Coordinates;
  to: Coordinates;
  weight: number;
  spread: number;
  depth: number;
};

const TAU = 2 * Math.PI;
const MAX_CANVAS_PIXELS = 2_000_000;
const WORKSPACE_FRAME: Coordinates[] = [
  [-1.04, -0.56],
  [1.04, -0.56],
  [1.1, -0.5],
  [1.1, 0.52],
  [1.04, 0.58],
  [-1.04, 0.58],
  [-1.1, 0.52],
  [-1.1, -0.5],
  [-1.04, -0.56],
];
const DOCUMENT_FRAME: Coordinates[] = [
  [-0.66, -0.88],
  [0.26, -0.88],
  [0.64, -0.49],
  [0.64, 0.82],
  [-0.66, 0.82],
  [-0.66, -0.88],
];

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, mix: number) =>
  from + (to - from) * mix;

function line(
  from: Coordinates,
  to: Coordinates,
  weight: number,
  spread: number,
  depth: number,
): Segment {
  return {
    from,
    to,
    weight: Math.hypot(to[0] - from[0], to[1] - from[1]) * weight,
    spread,
    depth,
  };
}

function outline(
  points: Coordinates[],
  weight: number,
  spread: number,
  depth: number,
) {
  return points
    .slice(1)
    .map((point, index) => line(points[index], point, weight, spread, depth));
}

const WORKSPACE_LINES = [
  ...outline(WORKSPACE_FRAME, 1.65, 0.016, 0.075),
  ...outline(WORKSPACE_FRAME, 0.62, 0.014, -0.12),
  line([-1.06, -0.36], [1.06, -0.36], 1.4, 0.012, 0.08),
  line([-0.57, -0.36], [-0.57, 0.55], 1.35, 0.012, 0.08),
  ...outline(
    [
      [-0.16, -0.17],
      [-0.36, 0.02],
      [-0.16, 0.21],
    ],
    2.6,
    0.022,
    0.12,
  ),
  ...outline(
    [
      [0.64, -0.17],
      [0.84, 0.02],
      [0.64, 0.21],
    ],
    2.6,
    0.022,
    0.12,
  ),
  line([0.39, -0.21], [0.09, 0.25], 2.6, 0.021, 0.12),
  ...[-0.19, 0.02, 0.23, 0.37].map((y, index) =>
    line([-0.96, y], [-0.71 - (index % 2) * 0.075, y], 1.45, 0.013, 0.1),
  ),
  line([-0.36, 0.39], [0.86, 0.39], 0.65, 0.011, 0.09),
  ...[-0.95, -0.84, -0.73].map((x) =>
    line([x, -0.46], [x + 0.036, -0.46], 3, 0.018, 0.08),
  ),
];

const DOCUMENT_LINES = [
  ...outline(DOCUMENT_FRAME, 1.65, 0.018, 0.07),
  ...outline(DOCUMENT_FRAME, 0.53, 0.014, -0.13),
  ...outline(
    [
      [0.26, -0.88],
      [0.26, -0.49],
      [0.64, -0.49],
    ],
    1.9,
    0.017,
    0.1,
  ),
  ...outline(
    [
      [-0.34, -0.08],
      [-0.12, 0.15],
      [0.3, -0.28],
    ],
    3.2,
    0.024,
    0.16,
  ),
  line([-0.38, 0.4], [0.37, 0.4], 1.55, 0.013, 0.09),
  line([-0.38, 0.58], [0.21, 0.58], 1.35, 0.013, 0.09),
];

function createParticles(mask: CanvasRenderingContext2D, count: number) {
  let seed = 876512;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const noise = () => random() + random() + random() - 1.5;
  const starPoint = starSampler(mask, random);

  function sampleSegments(segments: Segment[]) {
    let total = 0;
    const stops = segments.map((segment) => {
      total += segment.weight;
      return total;
    });
    return (): Point => {
      const pick = random() * total;
      const { from, to, spread, depth } =
        segments[stops.findIndex((stop) => pick < stop)];
      const at = random();
      return [
        lerp(from[0], to[0], at) + noise() * spread,
        lerp(from[1], to[1], at) + noise() * spread,
        depth + noise() * 0.04,
      ];
    };
  }

  const workspacePoint = sampleSegments(WORKSPACE_LINES);
  const documentPoint = sampleSegments(DOCUMENT_LINES);
  const particles = Array.from({ length: count }, () => {
    const points: readonly [Point, Point, Point] = [
      starPoint(),
      workspacePoint(),
      documentPoint(),
    ];
    return {
      points,
      phase: random(),
      depth: random(),
      size: random(),
      color: Math.floor(random() * PALETTE.length),
    };
  });
  const stars = Array.from({ length: 720 }, () => ({
    x: random(),
    y: random(),
    depth: random(),
    flare: random(),
    color: Math.floor(random() * PALETTE.length),
  }));
  return { particles, stars };
}

type Frame = {
  offset: number;
  chapter: 0 | 1;
  progress: number;
  elapsed: number;
  form?: Form;
  frozen?: boolean;
  placement?: { x: number; y: number; scale: number };
};

export function createConstellationRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  const mask = document.createElement("canvas").getContext("2d");
  if (!context || !mask || typeof Path2D === "undefined") return null;
  const { particles, stars } = createParticles(mask, 6100);
  const dots = PALETTE.map((color) => createSprite(color, false));
  const sparks = PALETTE.map((color) => createSprite(color, true));
  const centers = [0.725, 0.275, 0.71];
  const tilts = [0.23, -0.24, 0.17];
  const turns = [0.2, -0.11, -0.13];
  let width = 0;
  let height = 0;
  let mobile = false;

  function resize(nextWidth: number, nextHeight: number, compact: boolean) {
    width = nextWidth;
    height = nextHeight;
    mobile = compact;
    const density = Math.min(
      window.devicePixelRatio || 1,
      mobile ? 1.25 : 1.75,
      Math.sqrt(MAX_CANVAS_PIXELS / (width * height)),
    );
    const pixelWidth = Math.round(width * density);
    const pixelHeight = Math.round(height * density);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    context?.setTransform(density, 0, 0, density, 0, 0);
  }

  const workspace = orderPoints(particles.map((p) => p.points[1]));
  const documentShape = orderPoints(particles.map((p) => p.points[2]));
  let form: Form = "Star";
  let target = orderPoints(makeForm(form, particles));
  const current: Pose[] = target.map(([x, y, z]) => [x, y, z]);
  let source: Point[] = target;
  let changed = -3;
  const glide = (t: number) => t * t * t * (10 + t * (6 * t - 15));

  function draw({
    offset,
    chapter,
    progress,
    elapsed,
    placement,
    form: requested = "Star",
    frozen,
  }: Frame) {
    if (!context || !width || !height) return null;
    const next = chapter + 1;
    const phase = clamp((progress - 0.12) / 0.73);
    const mix = phase * phase * (3 - 2 * phase);
    const center = mobile ? 0.5 : lerp(centers[chapter], centers[next], mix);
    const centerX = placement?.x ?? width * center;
    const centerY =
      (placement?.y ?? (mobile ? 164 : height * 0.48)) +
      Math.sin(elapsed * 0.95) * (mobile ? 4 : 8);
    const scale =
      placement?.scale ??
      (mobile
        ? Math.min(width * 0.34, 137)
        : Math.min(width * 0.205, height * 0.34));
    if (form !== requested) {
      // Capture the visible pose, even when a tap interrupts an unfinished morph.
      source = current.map(([x, y, z]): Point => [x, y, z]);
      target = orderPoints(makeForm(requested, particles));
      form = requested;
      changed = elapsed;
    }
    if (frozen) changed = elapsed - 2;
    const age = elapsed - changed;
    const hero = chapter === 0 ? 1 - mix : 0;
    const yaw =
      lerp(tilts[chapter], tilts[next], mix) +
      Math.sin(offset * 0.0017) * 0.13 +
      Math.sin(elapsed * 0.7) * 0.19;
    const cosine = Math.cos(yaw),
      sine = Math.sin(yaw);
    const roll =
      lerp(turns[chapter], turns[next], mix) + Math.sin(elapsed * 0.83) * 0.075;
    const rollCos = Math.cos(roll);
    const rollSin = Math.sin(roll);

    context.clearRect(0, 0, width, height);
    const starCount = mobile ? 300 : stars.length;
    for (let index = 0; index < starCount; index++) {
      const star = stars[index];
      const driftX = elapsed * (3 + star.depth * 23);
      const driftY =
        elapsed * (2 + star.depth * 16) + offset * (0.05 + star.depth * 0.13);
      const x = (((star.x * width - driftX) % width) + width) % width;
      const y = (((star.y * height - driftY) % height) + height) % height;
      const size = 1.2 + star.flare * star.flare * 2.6;
      const edge = clamp(Math.min(x, width - x, y, height - y) / 18);
      const twinkle =
        0.86 + Math.sin(elapsed * (1 + star.flare) + star.x * TAU) * 0.14;
      context.globalAlpha = (0.16 + star.depth * 0.54) * twinkle * edge;
      context.drawImage(
        dots[star.color],
        x - size / 2,
        y - size / 2,
        size,
        size,
      );
      if (star.flare > 0.992) {
        context.globalAlpha = 0.58 * twinkle * edge;
        context.drawImage(sparks[star.color], x - 3.5, y - 3.5, 7, 7);
      }
    }

    context.globalCompositeOperation = "lighter";
    const intro = assembling.get(canvas);
    const opacity = intro?.opacity ?? 1;
    if (hero > 0 && opacity > 0) {
      const halo = context.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        scale * 1.25,
      );
      halo.addColorStop(0, "#643bff5e");
      halo.addColorStop(0.55, "#8e3aff22");
      halo.addColorStop(1, "#3614cf00");
      context.globalAlpha = hero * opacity;
      context.fillStyle = halo;
      context.fillRect(
        centerX - scale * 1.25,
        centerY - scale * 1.25,
        scale * 2.5,
        scale * 2.5,
      );
    }
    const particleCount = mobile ? mobileCount : particles.length;
    const angle = turn(form, elapsed);
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    const twist =
      form === "Star"
        ? 0
        : form === "Sevenfold vortex"
          ? Math.sin(elapsed * 0.9) * 0.78
          : -0.2;
    const c = Math.cos(twist),
      s = Math.sin(twist);
    const destination = chapter === 0 ? workspace : documentShape;
    for (let index = 0; index < particleCount; index++) {
      const point = particles[index];
      const p = current[index];
      if (chapter === 0) {
        const to = target[index];
        pose(p, form, to, elapsed);
        const localX = p[0] * cos + p[2] * sin;
        p[2] = p[2] * cos - p[0] * sin;
        p[0] = localX * c - p[1] * s;
        p[1] = localX * s + p[1] * c;
        if (age < 1.8) {
          const from = source[index];
          const blend = glide(
            clamp((age - 0.24 * clamp((from[1] + 1) * 0.5)) / 1.45),
          );
          p[0] = lerp(from[0], p[0], blend);
          p[1] = lerp(from[1], p[1], blend);
          p[2] = lerp(from[2], p[2], blend);
        }
      }
      const a = chapter === 0 ? p : workspace[index],
        b = destination[index];
      const x = lerp(a[0], b[0], mix);
      const y = lerp(a[1], b[1], mix);
      const z = lerp(a[2], b[2], mix);
      const rotatedX = x * cosine + z * sine;
      const rotatedZ = z * cosine - x * sine;
      const perspective = 1 / (1 - rotatedZ * 0.27);
      // Local drift and a traveling highlight keep settled forms alive.
      const drift =
        Math.sin(elapsed * (1.15 + point.size) + point.phase * TAU) *
        (mobile ? 1 : 1.6);
      const px =
        centerX +
        (rotatedX * rollCos - y * rollSin) * scale * perspective +
        drift;
      const py =
        centerY +
        (rotatedX * rollSin + y * rollCos) * scale * perspective +
        drift * (point.depth - 0.5);
      if (intro) {
        const destinationPoint = intro.points[index];
        if (destinationPoint) {
          destinationPoint.x = px;
          destinationPoint.y = py;
        } else {
          intro.points.push({ x: px, y: py });
        }
        if (!opacity) continue;
      }
      const band = Math.sin(x * 4.3 - y * 2.7 + rotatedZ * 5 - elapsed * 0.72);
      const light = clamp(0.56 + band * 0.24 + rotatedZ * 0.4);
      const hue =
        band > 0.69
          ? 4
          : band < -0.35
            ? point.color % 2 === 0
              ? 0
              : 5
            : (point.color % 3) + 1;
      const bright = point.size > 0.96 && light > 0.47;
      const dotSize =
        ((mobile ? 2.1 : 2.65) +
          point.size * point.size * 2.9 +
          (bright ? 2.4 : 0)) *
        perspective;
      context.globalAlpha = opacity * (0.36 + light * 0.63);
      context.drawImage(
        (bright ? sparks : dots)[hue],
        px - dotSize / 2,
        py - dotSize / 2,
        dotSize,
        dotSize,
      );
    }
    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 1;
    return center * 100;
  }

  return { resize, draw };
}
