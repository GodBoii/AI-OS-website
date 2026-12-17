import type { Role } from "./roles";

type Controls = { role: Role; paused: boolean; split: boolean; pulse: number };
export type JellyFrame = Controls & {
  carousel: boolean;
  grab: boolean;
  atX: number;
  atY: number;
  pullX: number;
  pullY: number;
  lookX: number;
  lookY: number;
  size: number;
  eyes: number;
};
export type RenderMessage =
  | { kind: "init"; canvas: OffscreenCanvas }
  | {
      kind: "frame";
      now: number;
      input: Omit<JellyFrame, "role"> & { role: Role["name"] };
    };

export function mountJelly(canvas: HTMLCanvasElement, control: Controls) {
  const events = new AbortController();
  const options = { signal: events.signal };
  const root = canvas.closest(".playground");
  const intro = root?.querySelector(".jelly-opening");
  let curtain: Animation | undefined;
  const input: JellyFrame = {
    ...control,
    carousel: false,
    grab: false,
    atX: 0,
    atY: 0,
    pullX: 0,
    pullY: 0,
    lookX: 0,
    lookY: 0,
    size: 600,
    eyes: 1,
  };
  let originX = 0,
    originY = 0,
    unit = 1;
  window.addEventListener(
    "pointermove",
    (e) => {
      input.lookX = e.clientX / innerWidth - 0.5;
      input.lookY = 0.5 - e.clientY / innerHeight;
      if (input.grab) {
        input.pullX = (e.clientX - originX) * unit;
        input.pullY = (originY - e.clientY) * unit;
      }
    },
    options,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const rect = canvas.getBoundingClientRect();
      unit = 2.92 / Math.max(1, rect.width);
      input.atX = (e.clientX - rect.left - rect.width / 2) * unit;
      input.atY = (rect.top + rect.height / 2 - e.clientY) * unit;
      input.grab = true;
      originX = e.clientX;
      originY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      input.grab = false;
      input.pullX = 0;
      input.pullY = 0;
    },
    options,
  );
  let visible = true,
    frame = 0,
    waiting = false,
    dirty = true;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  observer.observe(canvas);
  const resize = () => {
    input.size = Math.min(
      innerWidth < 720 ? 700 : 900,
      Math.round(
        Math.min(innerWidth, 600) * Math.min(2, devicePixelRatio) * 1.1,
      ),
    );
    dirty = true;
    start();
  };
  resize();
  window.addEventListener("resize", resize, options);
  let worker: Worker | undefined;
  let scene: ReturnType<typeof import("./jelly").createScene>;
  function ready() {
    waiting = false;
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (visible && (dirty || !control.paused)) start();
  }
  function fail() {
    worker?.terminate();
    worker = undefined;
    delete canvas.dataset.ready;
    cancelAnimationFrame(frame);
  }
  function start() {
    if (!frame && !events.signal.aborted) frame = requestAnimationFrame(tick);
  }
  canvas.addEventListener(
    "jellychange",
    () => {
      dirty = true;
      start();
    },
    options,
  );
  function tick(now: number) {
    frame = 0;
    if (!visible || events.signal.aborted) return;
    if (!worker && !scene) return;
    if (waiting) return;
    if (control.paused && !dirty) return;
    // The worker acknowledges each frame before the next display refresh
    // can submit another. A fixed millisecond gate skips fast displays.
    dirty = false;
    Object.assign(input, control);
    input.carousel = canvas.dataset.section === "roles";
    if (input.carousel || (scrollY > 6 && canvas.dataset.section === "hero")) {
      input.grab = false;
      input.pullX = input.pullY = 0;
    }
    // Querying the animation list can flush pending style changes. Only the
    // first 760 ms of the curtain timeline drive the eye reveal.
    if (intro?.isConnected) curtain ??= intro.getAnimations()[0];
    const age = intro?.isConnected ? curtain?.currentTime : undefined;
    input.eyes =
      typeof age === "number" ? Math.max(0, Math.min(1, (age - 450) / 310)) : 1;
    if (worker) {
      waiting = true;
      worker.postMessage({
        kind: "frame",
        now,
        input: { ...input, role: input.role.name },
      } satisfies RenderMessage);
    } else if (scene) {
      scene.render(now, input);
      ready();
    }
  }
  async function initialize() {
    if (canvas.transferControlToOffscreen && typeof Worker !== "undefined") {
      worker = new Worker(new URL("./jelly.worker.ts", import.meta.url));
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        if (data === "failed") fail();
        else ready();
      };
      const surface = canvas.transferControlToOffscreen();
      worker.postMessage(
        { kind: "init", canvas: surface } satisfies RenderMessage,
        [surface],
      );
    } else {
      const { createScene } = await import("./jelly");
      if (events.signal.aborted) return;
      scene = createScene(canvas);
    }
    start();
  }
  void initialize().catch(fail);
  return () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    worker?.terminate();
    scene?.dispose();
  };
}
