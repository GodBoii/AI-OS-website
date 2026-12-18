type Destination = { x: number; y: number };

// The hero keeps projecting its moving star while the intro borrows its points.
export const assembling = new WeakMap<HTMLCanvasElement, {
  points: Destination[];
  opacity: number;
}>();

function paintText(ctx: CanvasRenderingContext2D, root: Element) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    if (!element || element.closest("svg, .sr-only")) continue;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden") continue;
    ctx.save();
    ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
    ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    ctx.textBaseline = "middle";
    const rect = element.getBoundingClientRect();
    const rotated = element.matches("h1 em");
    if (rotated) {
      ctx.translate(rect.left, rect.bottom);
      const { a, b, c, d, e, f } = new DOMMatrix(style.transform);
      ctx.transform(a, b, c, d, e, f);
      ctx.translate(0, -element.clientHeight);
    }
    const panel = rotated || element.matches("p:first-of-type strong, a[href='/download'], button");
    if (panel && rect.width) {
      ctx.beginPath();
      ctx.roundRect(rotated ? 0 : rect.left, rotated ? 0 : rect.top,
        rotated ? element.clientWidth : rect.width, rotated ? element.clientHeight : rect.height, rotated ? 0 : 5);
      if (element.matches("button")) ctx.stroke();
      else {
        ctx.fill();
        ctx.globalCompositeOperation = "destination-out";
      }
    }
    for (const match of Array.from((node.textContent ?? "").matchAll(/\S+/g))) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const box = range.getBoundingClientRect();
      if (!box.width || box.top > innerHeight) continue;
      const label = style.textTransform === "uppercase" ? match[0].toUpperCase() : match[0];
      const x = rotated ? parseFloat(style.paddingLeft) : box.x;
      const y = rotated ? parseFloat(style.paddingTop) + parseFloat(style.lineHeight) / 2 : box.y + box.height / 2;
      ctx.fillText(label, x, y);
    }
    ctx.restore();
  }
}

export function pagePoints(page: HTMLElement, width: number, height: number, limit: number) {
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const ctx = mask.getContext("2d");
  if (!ctx) return { mask, points: [] };
  const hero = "section[aria-labelledby='hero-title']";
  const labels = page.querySelectorAll(
    `header .brand, header nav a, header .header-actions > :is(a,button), ${hero} h1, ${hero} p, ${hero} a, ${hero} button:not([data-sculpture])`,
  );
  for (const label of Array.from(labels)) {
    if (label.getBoundingClientRect().width) paintText(ctx, label);
  }
  for (const icon of Array.from(page.querySelectorAll(`header .brand-icon, header .menu-toggle svg:first-child, ${hero} svg`))) {
    const rect = icon.getBoundingClientRect();
    if (!rect.width || !(icon instanceof SVGSVGElement) || getComputedStyle(icon).visibility === "hidden") continue;
    ctx.save();
    ctx.translate(rect.x, rect.y);
    ctx.scale(rect.width / icon.viewBox.baseVal.width, rect.height / icon.viewBox.baseVal.height);
    ctx.lineWidth = 2;
    for (const path of Array.from(icon.querySelectorAll("path"))) {
      const shape = new Path2D(path.getAttribute("d") ?? "");
      if (path.hasAttribute("fill")) ctx.fill(shape);
      else ctx.stroke(shape);
    }
    ctx.restore();
  }
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const points: Destination[] = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (pixels[(y * width + x) * 4 + 3] > 68) points.push({ x, y });
    }
  }
  // Stratified sampling preserves fine strokes even alongside large solid letters.
  const stride = Math.max(1, points.length / limit);
  const sampled = Array.from({ length: Math.floor(points.length / stride) }, (_, i) =>
    points[Math.floor((i + Math.random()) * stride)]);

  // Keep fine lettering legible between the last arriving sparks and the live type.
  for (let i = 3; i < pixels.length; i += 4) {
    if (!pixels[i]) continue;
    pixels[i - 3] = 230;
    pixels[i - 2] = 219;
    pixels[i - 1] = 255;
    pixels[i] *= Math.random();
  }
  const grain = new ImageData(pixels, width, height);
  ctx.putImageData(grain, 0, 0);
  return { mask, points: sampled };
}
