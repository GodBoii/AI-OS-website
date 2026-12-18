import type { Form, Point } from "./starForms";

export const mobileCount = 2600;

// Give equal-sized spatial neighborhoods the same particle IDs in every
// sculpture. Partition the mobile subset independently so it spans the form.
export function orderPoints(points: Point[]) {
  function partition(start: number, end: number, depth: number) {
    if (end - start < 2) return;
    const axis = depth % 5 === 4 ? 2 : depth % 2;
    const middle = (start + end) >>> 1;
    // Select the median in place without sorting both halves at every level.
    let lo = start,
      hi = end - 1;
    while (lo < hi) {
      const pivot = points[(lo + hi) >>> 1][axis];
      let i = lo,
        j = hi;
      while (i <= j) {
        while (points[i][axis] < pivot) i++;
        while (points[j][axis] > pivot) j--;
        if (i <= j) {
          const temp = points[i];
          points[i++] = points[j];
          points[j--] = temp;
        }
      }
      if (middle <= j) hi = j;
      else if (middle >= i) lo = i;
      else break;
    }
    partition(start, middle, depth + 1);
    partition(middle, end, depth + 1);
  }
  partition(0, Math.min(mobileCount, points.length), 0);
  partition(mobileCount, points.length, 0);
  return points;
}

export type Pose = [number, number, number];

// Motion is evaluated in local coordinates before the camera projection.
// Reuse each output triple across frames, including during interruptions.
export function pose(out: Pose, form: Form, point: Point, time: number) {
  let [x, y, z] = point;
  switch (form) {
    case "Butterfly":
      z += Math.abs(x) * 0.55 * Math.sin(time * 4);
      break;
    case "Velvet octopus":
      x += Math.max(0, y + 0.18) * 0.14 * Math.sin(6 * y + time * 2.6);
      y += 0.035 * Math.sin(3 * x + time * 2);
      break;
    case "Clockwork eye": {
      const blink = Math.max(0, Math.cos(time * 1.75)) ** 64;
      if (x * x + y * y < 0.18 && z > 0.1) x += 0.072 * Math.sin(time * 1.9);
      y *= 1 - 0.94 * blink;
      break;
    }
    case "Midnight forest":
      x += 0.04 * (0.83 - y) * Math.sin(time * 1.7 + y * 2);
      break;
    case "Electric bloom":
      z += 0.19 * Math.cos(time * 2.4 + Math.hypot(x, y) * 5);
      break;
    case "Glass mushroom":
      x += 0.045 * Math.sin(time * 2 + y * 3);
      y += 0.036 * Math.cos(time * 3 + x * 4);
      break;
    case "Flying saucer":
      x += 0.082 * Math.sin(time * 1.47);
      y += 0.04 * Math.sin(time * 3) + 0.12 * x * Math.cos(time * 2);
      break;
    case "Sky manta":
      y += 0.36 * Math.abs(x) * Math.sin(time * 2.9 - Math.abs(x) * 2.1);
      z += 0.2 * Math.abs(x) * Math.cos(time * 2.9 - Math.abs(x) * 2.1);
      break;
    case "Heart": {
      const beat = 1 + 0.064 * Math.max(0, Math.sin(time * 5)) ** 6;
      x *= beat;
      y *= beat;
      break;
    }
  }
  out[0] = x;
  out[1] = y;
  out[2] = z;
}

export function turn(form: Form, time: number) {
  switch (form) {
    case "Tesseract":
      return Math.sin(time * 0.84) * 0.84;
    case "Trefoil":
    case "Double helix":
      return Math.sin(time * 0.62) * 0.54;
    default:
      return 0;
  }
}
