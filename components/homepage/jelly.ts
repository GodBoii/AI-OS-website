import * as THREE from "three";
import { createMolder } from "./gelVolume";
import { syrup } from "./gelMaterial";
import { star, writer, coder, organizer, type Role } from "./roles";
import { createMiniatures } from "./miniatures";
import { molds } from "./molds";

function starSurface() {
  const positions: number[] = [];
  const indices: number[] = [];
  const sides = 128,
    bands = 56;
  for (let j = 0; j <= bands; j++) {
    const v = (j / bands - 0.5) * Math.PI;
    for (let i = 0; i < sides; i++) {
      const u = (i / sides) * 2 * Math.PI;
      const x = Math.cos(u),
        y = Math.sin(u);
      const r = Math.cos(v);
      let w = x * r,
        h = y * r;
      const point = (1 + Math.cos(4 * u)) * 0.5;
      const radius = 0.61 + 0.39 * Math.pow(point, 2.4) * r ** 2;
      w *= radius;
      h *= radius;
      positions.push(w, h, 0.54 * Math.sin(v));
      if (j < bands) {
        const a = j * sides + i,
          b = j * sides + ((i + 1) % sides);
        indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
  }
  return { positions: new Float32Array(positions), indices };
}

export function mountJelly(
  canvas: HTMLCanvasElement,
  control: { role: Role; paused: boolean; split: boolean; pulse: number },
) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    -1.46,
    1.46,
    1.46,
    -1.46,
    0.1,
    10,
  );
  camera.position.z = 5;
  const group = new THREE.Group();
  scene.add(group);
  const base = starSurface();
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(base.positions, 3);
  geometry.setAttribute("position", position);
  geometry.setIndex(base.indices);
  geometry.computeVertexNormals();
  const jelly = syrup(star.color, true);
  const body = new THREE.Mesh(geometry, jelly);
  group.add(body);
  const dark = syrup("#1e0c1a"),
    white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const sphere = new THREE.SphereGeometry(1, 32, 24);
  function ball(
    parent: THREE.Object3D,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    r: number,
  ) {
    const mesh = new THREE.Mesh(sphere, material);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(r);
    parent.add(mesh);
    return mesh;
  }
  const face = new THREE.Group();
  group.add(face);
  const eyes = [-1, 1].map((sign) => {
    const eye = new THREE.Group();
    face.add(eye);
    eye.position.set(sign * 0.164, 0.032, 0.524);
    ball(eye, dark, 0, 0, 0, 0.069).scale.y = 0.098;
    ball(eye, white, -0.019, 0.036, 0.059, 0.023);
    ball(eye, white, 0.024, -0.033, 0.053, 0.009);
    return eye;
  });
  function line(
    points: number[][],
    radius: number,
    material: THREE.Material,
    parent: THREE.Object3D,
  ) {
    const path = new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(path, 32, radius, 12, false),
      material,
    );
    parent.add(tube);
    for (const point of [path.getPoint(0), path.getPoint(1)])
      ball(parent, material, point.x, point.y, point.z, radius);
  }
  line(
    [
      [-0.051, -0.031, 0.548],
      [0, -0.066, 0.55],
      [0.051, -0.031, 0.548],
    ],
    0.012,
    dark,
    face,
  );
  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, 0.014, 12, 128),
    syrup("#cdc0ff"),
  );
  orbit.rotation.set(1.14, 0.04, 0.08);
  const ring = new THREE.Group();
  ring.add(orbit);
  ring.rotation.z = 0.32;
  group.add(ring);
  let molder: ReturnType<typeof createMolder> | undefined;
  function mold(role: Role) {
    molder ??= createMolder(jelly);
    return molder.mold(role);
  }
  const models = new Map<Role, THREE.Group>();
  function solid(role: Role, material: THREE.Material) {
    const model = new THREE.Group();
    const { geometry } = mold(role);
    model.add(new THREE.Mesh(geometry, material));
    model.rotation.z = (-molds[role.name].tilt * Math.PI) / 180;
    return model;
  }
  const mask = new THREE.Group();
  group.add(mask);
  mask.add(face);
  function fitFace(role: Role, parent: THREE.Group, features: THREE.Object3D) {
    const {
      eyes: [x, y, size],
      tilt,
    } = molds[role.name];
    parent.rotation.z = (-tilt * Math.PI) / 180;
    features.scale.setScalar(size);
    features.position.set(
      (x - 100) * 0.0096,
      (100 - y) * 0.0096,
      role === star ? 0 : mold(role).depth + 0.032 - 0.524 * size,
    );
  }
  function show(role: Role) {
    body.visible = ring.visible = role === star;
    if (role !== star && !models.has(role)) {
      const model = solid(role, jelly);
      models.set(role, model);
      group.add(model);
    }
    models.forEach((model, key) => {
      model.visible = key === role;
    });
    fitFace(role, mask, face);
  }
  const pearlMaterial = syrup(star.color);
  const pearls = Array.from({ length: 8 }, (_, i) =>
    ball(
      scene,
      pearlMaterial,
      0,
      0,
      0,
      [0.043, 0.084, 0.029, 0.064, 0.032, 0.076, 0.036, 0.05][i],
    ),
  );
  const smallMaterials = new Map<Role, THREE.ShaderMaterial>();
  function makeSmall(role: Role) {
    let material = smallMaterials.get(role);
    if (!material) {
      material = syrup(role.color);
      smallMaterials.set(role, material);
    }
    const copy = new THREE.Group();
    const features = face.clone(),
      holder = new THREE.Group();
    holder.add(features);
    fitFace(role, holder, features);
    features.children.forEach((child) => {
      if (child instanceof THREE.Group) child.scale.y = 1;
    });
    if (role === star) {
      const halo = ring.clone();
      halo.visible = true;
      copy.add(new THREE.Mesh(geometry, material), halo);
    } else copy.add(solid(role, material));
    copy.add(holder);
    return copy;
  }
  const thumbnails = createMiniatures(renderer, camera, makeSmall);
  function splitTeam() {
    return [writer, organizer, coder].map((role) => {
      const part = makeSmall(role);
      scene.add(part);
      return part;
    });
  }
  let mini: THREE.Group[] = [];
  const pointer = new THREE.Vector2(),
    spring = new THREE.Vector2(),
    velocity = new THREE.Vector2(),
    target = new THREE.Vector2();
  let grab: THREE.Vector2 | null = null,
    burst = 0;
  const events = new AbortController();
  const options = { signal: events.signal };
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight);
      if (grab)
        target
          .set(e.clientX - grab.x, grab.y - e.clientY)
          .multiplyScalar(
            2.9 / Math.max(1, canvas.getBoundingClientRect().width),
          )
          .clampLength(0, 0.44);
    },
    options,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      jelly.uniforms.contact.value.set(
        ((e.clientX - rect.left) / rect.width - 0.5) * 2.92,
        (0.5 - (e.clientY - rect.top) / rect.height) * 2.92,
      );
      canvas.setPointerCapture(e.pointerId);
      grab = new THREE.Vector2(e.clientX, e.clientY);
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      if (target.length() > 0.3) burst = 1;
      grab = null;
      target.set(0, 0);
    },
    options,
  );
  const resize = new ResizeObserver(() => {
    const size = Math.min(
      innerWidth < 720 ? 720 : 960,
      Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)),
    );
    if (size > 0 && canvas.width !== size) {
      renderer.setSize(size, size, false);
      last = 0;
      dirty = true;
    }
  });
  resize.observe(canvas);
  let time = 0,
    last = 0,
    frame = 0,
    role: Role = star,
    progress = 1,
    split = 0,
    pulse = -1,
    dirty = true;
  let displayed: Role = star;
  let visible = true;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(canvas);
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      delete canvas.dataset.ready;
    },
    options,
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      dirty = true;
    },
    options,
  );
  const fromColor = jelly.uniforms.tint.value.clone(),
    toColor = fromColor.clone();
  function render(now: number) {
    frame = requestAnimationFrame(render);
    const dt = Math.min(0.06, (now - last) / 1000);
    if (!visible || dt < 0.013 || context?.isContextLost()) return;
    last = now;
    const { paused } = control;
    if (
      paused &&
      !dirty &&
      pulse === control.pulse &&
      role === control.role &&
      split === Number(control.split) &&
      progress === 1
    )
      return;
    dirty = false;
    if (!paused) time += dt;
    if (role !== control.role) {
      role = control.role;
      progress = 0;

      fromColor.copy(jelly.uniforms.tint.value);
      toColor.set(role.color).convertLinearToSRGB();
    }
    if (progress < 1) {
      progress = paused ? 1 : Math.min(1, progress + dt * 1.65);
      if (displayed !== role && (progress > 0.32 || paused)) {
        displayed = role;
        show(role);
      }
      jelly.uniforms.tint.value.lerpColors(
        fromColor,
        toColor,
        1 - (1 - progress) ** 3,
      );
    }
    if (pulse !== control.pulse) {
      pulse = control.pulse;
      velocity.y += 2.4;
      burst = 1;
    }
    velocity
      .addScaledVector(target, 130 * dt)
      .addScaledVector(spring, -130 * dt)
      .multiplyScalar(Math.exp(-7.4 * dt));
    spring.addScaledVector(velocity, dt);
    split = paused
      ? Number(control.split)
      : THREE.MathUtils.damp(split, Number(control.split), 8, dt);
    const motion = paused ? 0 : 1;
    jelly.uniforms.clock.value = time;
    jelly.uniforms.pull.value.copy(spring).multiplyScalar(motion);

    jelly.uniforms.press.value = THREE.MathUtils.damp(
      jelly.uniforms.press.value,
      grab ? motion : 0,
      17,
      dt,
    );
    pearlMaterial.uniforms.tint.value.copy(jelly.uniforms.tint.value);
    const bounce = Math.sin(time * 2.2) * motion;
    const stretch =
      motion *
      (spring.length() * 0.23 + Math.sin(progress * Math.PI * 2) * 0.12);
    group.scale
      .set(
        1 + stretch * (Math.abs(spring.x) > 0.3 ? 1 : -0.44),
        1 + stretch * (Math.abs(spring.y) > 0.3 ? 1 : -0.44),
        1,
      )
      .multiplyScalar(1 - 0.44 * split);
    group.position.set(
      spring.x * 0.13 * motion,
      bounce * 0.046 + spring.y * 0.13 * motion,
      0,
    );
    group.rotation.set(
      motion * (-0.42 * pointer.y + 0.1 * Math.sin(time)),
      motion * (0.55 * pointer.x + 0.235 * Math.sin(time * 1.4)),
      motion * (0.09 * bounce - 0.16 * spring.x),
    );
    const turn = Math.sin(progress * Math.PI);
    group.scale.x *= 1 - 0.23 * turn;
    group.rotation.y += Math.PI * 2 * (1 - (1 - progress) ** 2);
    fitFace(displayed, mask, face);
    face.position.x += (pointer.x * 0.066 + spring.x * 0.32) * motion;
    face.position.y += (pointer.y * 0.066 + spring.y * 0.32) * motion;
    for (const eye of eyes)
      eye.scale.y = !paused && time % 4.2 > 4.105 ? 0.08 : 1;
    ring.rotation.z = 0.32 + 0.1 * bounce;
    burst = Math.max(0, burst - dt * 1.2);
    pearls.forEach((pearl, i) => {
      const a = i * 2.4 + time * 0.09 + 0.49;
      const r = 1.08 + 0.13 * Math.sin(i * 13 + time * 1.45) + burst * 0.12;
      pearl.position.set(Math.cos(a) * r, Math.sin(a) * r, Math.sin(i) * 0.6);
    });
    if (split > 0.01 && !mini.length) mini = splitTeam();
    mini.forEach((part, i) => {
      const a = (i * Math.PI * 2) / 3 + time * 0.22;
      part.visible = split > 0.01;
      part.scale.setScalar(0.36 * split);
      part.position.set(Math.cos(a) * split, Math.sin(a) * split, 0.2);
      part.rotation.z = 0.18 * Math.sin(a);
    });
    if (!paused && canvas.dataset.ready) thumbnails?.draw();
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  }
  frame = requestAnimationFrame(render);
  return () => {
    cancelAnimationFrame(frame);
    events.abort();
    resize.disconnect();
    observer.disconnect();
    scene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry.dispose();
        node.material.dispose();
      }
    });
    thumbnails?.dispose();
    smallMaterials.forEach((material) => material.dispose());
    molder?.dispose();
    renderer.dispose();
  };
}
