import { useEffect, useId, useRef } from "react";

let lastMap: { width: number; height: number; src: string } | undefined;

// Encode an inward displacement along a capsule's curved shoulder.
// Neutral gray leaves the central reading area undisturbed.
function shoulder(width: number, height: number) {
  if (!width || !height) return;
  if (lastMap?.width === width && lastMap.height === height) return lastMap.src;
  const map = document.createElement("canvas");
  map.width = width;
  map.height = height;
  const ctx = map.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const pixels = ctx.createImageData(width, height);
  const rgba = new Uint32Array(pixels.data.buffer);
  const radius = height / 2;
  const left = Math.ceil(radius);
  const right = Math.floor(width - radius);
  for (let y = 0; y < height; y++) {
    const dy = y - radius;
    for (let x = 0; x < width; x++) {
      const dx = x - Math.max(radius, Math.min(x, width - radius));
      const distance = Math.max(0.01, Math.hypot(dx, dy));
      const t = Math.min(1, Math.max(0, (radius - distance) / 15));
      const power = 120 * (1 - t) ** 2 * Math.sqrt(t * (2 - t)) * 2;
      const i = (y * width + x) * 4;
      pixels.data[i] = 128 - (power * dx) / distance;
      pixels.data[i + 1] = 128 - (power * dy) / distance;
      pixels.data[i + 3] = 255;
      // Every pixel along the straight part of a row has the same displacement.
      if (x === left && right > left) {
        rgba.fill(rgba[i / 4], i / 4 + 1, y * width + right + 1);
        x = right;
      }
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const src = map.toDataURL();
  lastMap = { width, height, src };
  return src;
}
export default function HeaderLens() {
  const id = "lens" + useId().replace(/:/g, "");
  const map = useRef<SVGFEImageElement>(null);
  useEffect(() => {
    const image = map.current,
      bar = image?.closest("header");
    if (!bar || !image) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function refresh() {
      if (!bar || !image) return;
      const src = shoulder(bar.offsetWidth, bar.offsetHeight);
      if (src) {
        image.setAttribute("href", src);
        bar.style.setProperty("--lens-filter", "url(#" + id + ") blur(1.85px)");
      }
    }
    const size = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    });
    size.observe(bar);
    function light(e: PointerEvent) {
      if (!bar || motion.matches) return;
      const rect = bar.getBoundingClientRect();
      bar.style.setProperty("--lit-x", e.clientX - rect.left + "px");
      bar.style.setProperty("--lit-y", e.clientY - rect.top + "px");
    }
    bar.addEventListener("pointermove", light);
    bar.addEventListener("pointerdown", light);
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      bar.removeEventListener("pointermove", light);
      bar.removeEventListener("pointerdown", light);
    };
  }, [id]);
  return (
    <svg className="lens-map" aria-hidden="true" width="0" height="0">
      <defs>
        <filter
          id={id}
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            ref={map}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="map"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale="30"
            xChannelSelector="R"
            yChannelSelector="G"
            result="pass"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale="33"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feColorMatrix
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="red"
          />
          <feColorMatrix
            in="pass"
            values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
          />
          <feBlend in2="red" mode="screen" />
        </filter>
      </defs>
    </svg>
  );
}
