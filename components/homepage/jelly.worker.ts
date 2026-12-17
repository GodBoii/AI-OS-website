import { createScene } from "./jelly";
import { forms, star } from "./roles";
import type { RenderMessage } from "./jellyInput";

let scene: ReturnType<typeof createScene>;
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
};
