import { drawWave } from "./waveRenderer";

// Each front carries its own color until it has crossed the furthest corner.
// Keeping fronts independent lets another tap start during a previous wave.
export function ripple(root: HTMLElement, x: number, y: number, sky?: string) {
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  const wave = document.createElement("div");
  wave.className = "color-wave";
  const size = radius * 2.22;
  Object.assign(wave.style, {
    width: size + "px",
    height: size + "px",
    left: x + "px",
    top: y + "px",
    backgroundColor: sky ?? "transparent",
  });
  root.append(wave);
  const animation = wave.animate(
    [
      { transform: "translate(-50%,-50%) scale(.015)", borderRadius: "50%" },
      {
        transform: "translate(-50%,-50%) scale(.41,.44)",
        borderRadius: "46% 54% 49% 51% / 53% 47% 55% 45%",
        offset: 0.42,
      },
      { transform: "translate(-50%,-50%) scale(1)", borderRadius: "50%" },
    ],
    { duration: 680, easing: "cubic-bezier(.3,.03,.23,1)", fill: "forwards" },
  );
  drawWave(root, { wave, animation, x, y, size, sky });
  animation.onfinish = () => {
    if (sky) root.style.backgroundColor = sky;
    wave.remove();
  };
  animation.oncancel = () => wave.remove();
}
