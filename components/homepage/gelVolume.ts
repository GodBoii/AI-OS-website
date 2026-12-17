import { BufferAttribute, BufferGeometry, Material } from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { molds } from "./molds";
import type { Role } from "./roles";

const resolution = 76;
const span = 218;
const unit = span / resolution;
const plane = resolution * resolution;

// Two chamfer sweeps convert the antialiased outline into an interior distance.
// The distance controls thickness, so even a narrow handle gets a round edge.
function distanceField(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  path: string,
) {
  ctx.clearRect(0, 0, resolution, resolution);
  ctx.save();
  ctx.translate(resolution / 2, resolution / 2);
  ctx.scale(1 / unit, -1 / unit);
  ctx.translate(-100, -100);
  ctx.fill(new Path2D(path));
  ctx.restore();
  const pixels = ctx.getImageData(0, 0, resolution, resolution).data;
  const d = new Float32Array(plane);
  for (let i = 0; i < plane; i++) {
    const a = pixels[i * 4 + 3] / 255;
    d[i] = a === 1 ? resolution : a === 0 ? -resolution : a - 0.5;
  }
  for (const sign of [1, -1]) {
    for (const direction of [1, -1]) {
      const row = resolution * direction;
      for (let j = resolution + 1; j < plane - resolution - 1; j++) {
        const i = direction > 0 ? j : plane - j - 1;
        if (sign * d[i] < 0) continue;
        const straight =
          Math.min(
            Math.max(-0.5, sign * d[i - direction]),
            Math.max(-0.5, sign * d[i - row]),
          ) + 1;
        const diagonal =
          Math.max(
            -0.5,
            Math.min(
              sign * d[i - row - direction],
              sign * d[i - row + direction],
            ),
          ) + Math.SQRT2;
        d[i] = sign * Math.min(sign * d[i], straight, diagonal);
      }
    }
  }
  return d;
}

export function createMolder(material: Material) {
  const grid = new MarchingCubes(resolution, material, false, false, 65000);
  const scratch = new Float32Array(grid.field.length);
  const slots = new Int32Array(65536);
  const bits = new Uint32Array(grid.positionArray.buffer);

  // MarchingCubes emits triangle soup. Compact its temporary buffers in place,
  // sharing only exact matches. A hash collision just costs an extra vertex.
  function indexedSurface() {
    const positions = grid.positionArray;
    const normals = grid.normalArray;
    const indices = new Array<number>(grid.count);
    slots.fill(-1);
    let end = 0;
    for (let i = 0; i < grid.count * 3; i += 3) {
      const hash =
        Math.imul(bits[i], 73856093) ^
        Math.imul(bits[i + 1], 19349663) ^
        Math.imul(bits[i + 2], 83492791);
      const slot = (hash ^ (hash >>> 16)) & 65535;
      let j = slots[slot];
      if (
        j < 0 ||
        positions[j] !== positions[i] ||
        positions[j + 1] !== positions[i + 1] ||
        positions[j + 2] !== positions[i + 2] ||
        normals[j] !== normals[i] ||
        normals[j + 1] !== normals[i + 1] ||
        normals[j + 2] !== normals[i + 2]
      ) {
        slots[slot] = j = end;
        for (let k = 0; k < 3; k++) {
          positions[end] = positions[i + k];
          normals[end++] = normals[i + k];
        }
      }
      indices[i / 3] = j / 3;
    }
    const geometry = new BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute(
      "position",
      new BufferAttribute(positions.slice(0, end), 3),
    );
    geometry.setAttribute(
      "normal",
      new BufferAttribute(normals.slice(0, end), 3),
    );
    geometry.scale(span / 200, span / 200, span / 200);
    return geometry;
  }
  const surface =
    typeof OffscreenCanvas === "function"
      ? new OffscreenCanvas(resolution, resolution)
      : document.createElement("canvas");
  const ctx = surface.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Cannot rasterize jelly shapes");
  ctx.canvas.width = ctx.canvas.height = resolution;
  grid.isolation = 0;
  const cache = new Map<Role, { geometry: BufferGeometry; depth: number }>();
  const mold = (role: Role) => {
    const cached = cache.get(role);
    if (cached) return cached;
    const { parts, eyes } = molds[role.name];
    // No vertex colors are used, so the palette never needs resetting.
    grid.normal_cache.fill(0);
    grid.field.fill(-40);
    let firstPlane = resolution;
    let lastPlane = 0;
    parts.forEach((path, index) => {
      const field = distanceField(ctx, path);
      let radius = 1;
      for (let i = 0; i < plane; i++)
        radius = Math.max(radius, field[i] * unit);
      const relief =
        (role.name === "Accountant" && index > 0) ||
        (role.name === "Assistant" && index >= 4) ||
        (role.name === "Operator" && index > 0);
      const thickness = relief ? 6 : Math.min(33, 5 + radius * 0.61);
      const offset = relief ? 30 : index * 0.9;
      const start = Math.max(
        1,
        Math.floor((offset - thickness - 9) / unit) + resolution / 2,
      );
      const bound = Math.min(
        resolution - 2,
        Math.ceil((offset + thickness + 9) / unit) + resolution / 2,
      );
      firstPlane = Math.min(firstPlane, start);
      lastPlane = Math.max(lastPlane, bound);
      for (let i = 0; i < plane; i++) {
        const distance = field[i] * unit;
        if (distance < -10) continue;
        const edge = Math.min(1, (distance + 1.25) / (radius + 1.25));
        const section = edge * (2 - edge);
        for (let z = start; z <= bound; z++) {
          const depth = ((z - resolution / 2) * unit - offset) / thickness;
          const value = (section - depth * depth) * thickness * 0.5;
          const j = i + z * plane;
          const previous = grid.field[j];
          const overlap = Math.max(0, 3 - Math.abs(previous - value));
          grid.field[j] = Math.max(previous, value) + (overlap * overlap) / 12;
        }
      }
    });
    // Smooth the field before triangulation, preserving the domes on keys and lenses.
    for (let pass = 0; pass < 2; pass++) {
      const src = scratch;
      src.set(grid.field);
      for (let i = firstPlane * plane; i < (lastPlane + 1) * plane; i++) {
        if (src[i] < -8) continue;
        grid.field[i] =
          (src[i] * 4 +
            src[i + 1] +
            src[i - 1] +
            src[i + resolution] +
            src[i - resolution] +
            src[i + plane] +
            src[i - plane]) /
          10;
      }
    }
    grid.update();
    const geometry = indexedSurface();
    const x = Math.round((eyes[0] - 100) / unit + resolution / 2);
    const y = Math.round((100 - eyes[1]) / unit + resolution / 2);
    let z = resolution - 2;
    while (z > resolution / 2 && grid.field[x + y * resolution + z * plane] < 0)
      z--;
    const result = {
      geometry,
      depth: ((z - resolution / 2 + 0.5) * unit) / 100,
    };
    cache.set(role, result);
    return result;
  };
  return {
    mold,
    dispose: () => {
      grid.geometry.dispose();
      cache.forEach(({ geometry }) => geometry.dispose());
    },
  };
}
