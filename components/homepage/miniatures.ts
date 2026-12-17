import {
  Scene,
  Vector4,
  type Camera,
  type Group,
  type WebGLRenderer,
} from "three";
import { forms, type Role } from "./roles";

// Share the live renderer and its meshes. Drawing one pose per role avoids
// allocating a separate WebGL context for every draggable jelly.
export function createMiniatures(
  renderer: WebGLRenderer,
  camera: Camera,
  make: (role: Role) => Group,
) {
  const root = renderer.domElement.closest(".playground");
  if (!root) return;
  const cache = new Map<Role, string>();
  const scene = new Scene();
  const snapshot = document.createElement("canvas");
  snapshot.width = snapshot.height = 280;
  const ctx = snapshot.getContext("2d");
  if (!ctx) return;
  const viewport = new Vector4();
  let pending: SVGImageElement[] = [];
  function refresh() {
    pending = Array.from(
      root?.querySelectorAll<SVGImageElement>(
        "image[data-miniature]:not([href])",
      ) ?? [],
    );
  }
  const observer = new MutationObserver(refresh);
  observer.observe(root, { childList: true, subtree: true });
  refresh();
  return {
    draw() {
      while (pending.length) {
        const node = pending.shift();
        const role = forms.find(
          (item) => item.name === node?.dataset.miniature,
        );
        if (!node || !role || node.closest(".star-stage")) continue;
        const src = cache.get(role);
        if (src) {
          node.setAttribute("href", src);
          continue;
        }
        const figure = make(role);
        figure.rotation.set(0.08, -0.14, 0.035);
        scene.add(figure);
        renderer.getViewport(viewport);
        const side = Math.min(snapshot.width, renderer.domElement.width);
        renderer.setViewport(0, 0, side, side);
        renderer.render(scene, camera);
        ctx.clearRect(0, 0, 280, 280);
        ctx.drawImage(
          renderer.domElement,
          0,
          renderer.domElement.height - side,
          side,
          side,
          0,
          0,
          280,
          280,
        );
        renderer.setViewport(viewport);
        scene.remove(figure);
        const image = snapshot.toDataURL();
        cache.set(role, image);
        node.setAttribute("href", image);
        break;
      }
    },
    dispose() {
      observer.disconnect();
      cache.clear();
    },
  };
}
