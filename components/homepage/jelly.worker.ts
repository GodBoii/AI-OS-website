import { createScene } from "./jelly";
import { forms, star } from "./roles";
import type { RenderMessage } from "./jellyInput";
import type { PreparedMold } from "./gel.worker";

let scene: ReturnType<typeof createScene>;
let started = false;

function prepareShapes() {
  if (typeof Worker === "undefined") return;
  // The renderer can always build a missing shape synchronously if nested
  // workers are unavailable, blocked, or still preparing it.
  try {
    const worker = new Worker(new URL("./gel.worker.ts", import.meta.url));
    worker.onmessage = ({ data }: MessageEvent<PreparedMold | "done">) => {
      if (data === "done") worker.terminate();
      else scene?.prepare(data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      worker.terminate();
      console.warn("Using on-demand jelly shapes", event.message);
    };
  } catch (error) {
    console.warn("Using on-demand jelly shapes", error);
  }
}

self.onmessage = ({ data }: MessageEvent<RenderMessage>) => {
  if (data.kind === "init") {
    scene = createScene(data.canvas);
    if (!scene) self.postMessage("failed");
    return;
  }
  if (!scene) return;
  const role = forms.find((item) => item.name === data.input.role) ?? star;
  scene.render(data.now, { ...data.input, role });
  self.postMessage("painted");
  if (!started && !data.input.paused) {
    started = true;
    prepareShapes();
  }
};
