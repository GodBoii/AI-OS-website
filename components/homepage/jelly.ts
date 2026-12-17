import * as THREE from "three";
import {
  roles,
  star,
  writer,
  coder,
  operator,
  organizer,
  type Role,
} from "./roles";

// Rings of latitude form a soft volume. Keeping the same vertex order lets
// the entire surface (including the specular highlights) follow each morph.
function surface(role: Role) {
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
      const corner = (Math.abs(x) ** 6 + Math.abs(y) ** 6) ** (-1 / 6);
      let w = x * r,
        h = y * r;
      if (role === star) {
        const point = (1 + Math.cos(4 * u)) * 0.5;
        const radius = 0.61 + 0.39 * Math.pow(point, 2.4) * r ** 2;
        w *= radius;
        h *= radius;
      } else if (role === operator) {
        w *= 0.66 * (1 + 0.08 * y);
        h *= 0.96;
      } else {
        const edge = 1 + (corner - 1) * r * r;
        w *= edge * 0.93;
        h *= edge * 0.68;
        if (role === writer) {
          const tail = Math.exp(-(((u - 4.14) / 0.19) ** 2)) * r ** 5;
          h -= tail * 0.32;
          w -= tail * 0.14;
        }
        if (role === organizer)
          h +=
            0.19 *
              r ** 4 *
              Math.min(1, Math.max(0, (y - 0.42) * 4)) *
              Math.min(1, Math.max(0, (-x - 0.03) * 7)) -
            0.06;
      }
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

function syrup(hex: string) {
  const color = new THREE.Color(hex).convertLinearToSRGB();
  return new THREE.ShaderMaterial({
    uniforms: { tint: { value: color } },
    vertexShader: `
 varying vec3 n;
 varying vec3 p;
 void main(){
 n=normalMatrix*normal;
 p=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 varying vec3 n;
 varying vec3 p;
 uniform vec3 tint;
 float band(float x,float width){return 1.-smoothstep(width,width+.014,abs(x));}
 void main(){
 vec3 N=normalize(n);
 float z=max(0.,N.z);
 float rim=pow(1.-z,2.);
 vec3 col=tint*(.83+.19*z-.11*N.y);
 col=mix(col,vec3(1.),.09+.14*max(0.,-N.y)+rim*.54);
 col+=vec3(.12,.075,.03)*smoothstep(.22,.94,-N.y);
 col*=1.-.2*band(z-.29,.045);
 col+=.32*band(z-.16,.028);
 vec3 R=reflect(vec3(0.,0.,-1.),N);
 float key=band(R.y-.78+.19*R.x,.115)*band(R.x+.35,.34)*smoothstep(-.32,.18,R.z);
 float strip=band(N.x-.81+.15*N.y,.024)*band(N.y-.15,.4);
 float bounce=pow(max(0.,dot(N,normalize(vec3(-.65,.7,.36)))),12.);
 col+=.34*bounce+.28*pow(max(0.,dot(N,normalize(vec3(.3,-.85,.25)))),16.);
 col=mix(col,vec3(1.),clamp(key+.8*strip+.75*rim*bounce,0.,1.));
 gl_FragColor=vec4(col,1.);
 }`,
  });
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
  const forms = new Map(roles.map((role) => [role, surface(role)]));
  const base = surface(star);
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(base.positions, 3);
  geometry.setAttribute("position", position);
  geometry.setIndex(base.indices);
  geometry.computeVertexNormals();
  const jelly = syrup(star.color);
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
    ball(eye, dark, 0, 0, 0, 0.061).scale.y = 0.092;
    ball(eye, white, -0.019, 0.036, 0.05, 0.02);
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
    syrup("#ffb790"),
  );
  orbit.rotation.set(1.14, 0.04, 0.08);
  const ring = new THREE.Group();
  ring.add(orbit);
  ring.rotation.z = 0.32;
  group.add(ring);
  const code = new THREE.Group(),
    mouse = new THREE.Group(),
    folder = new THREE.Group();
  group.add(code, mouse, folder);
  for (const sign of [-1, 1])
    line(
      [
        [0.41 * sign, 0.22, 0.51],
        [0.59 * sign, 0.04, 0.44],
        [0.41 * sign, -0.14, 0.51],
      ],
      0.05,
      white,
      code,
    );
  ball(mouse, dark, 0, 0.52, 0.46, 0.048).scale.y = 0.14;
  line(
    [
      [-0.72, 0.28, 0.36],
      [-0.4, 0.29, 0.47],
      [0.38, 0.29, 0.47],
      [0.72, 0.28, 0.36],
    ],
    0.025,
    white,
    folder,
  );
  const pearls = Array.from({ length: 8 }, (_, i) =>
    ball(
      scene,
      jelly,
      0,
      0,
      0,
      [0.043, 0.084, 0.029, 0.064, 0.032, 0.076, 0.036, 0.05][i],
    ),
  );
  const mini = [writer, organizer, coder].map((role) => {
    const copy = new THREE.Group();
    const form = forms.get(role);
    if (form) {
      const shape = new THREE.BufferGeometry();
      shape.setIndex(form.indices);
      shape.setAttribute(
        "position",
        new THREE.BufferAttribute(form.positions, 3),
      );
      shape.computeVertexNormals();
      copy.add(new THREE.Mesh(shape, syrup(role.color)), face.clone());
    }
    scene.add(copy);
    return copy;
  });
  const pointer = new THREE.Vector2(),
    spring = new THREE.Vector2(),
    velocity = new THREE.Vector2(),
    target = new THREE.Vector2();
  const twin = new THREE.Group();
  twin.add(new THREE.Mesh(geometry, jelly), face.clone());
  scene.add(twin);
  const launch = new THREE.Vector2();
  let grab: THREE.Vector2 | null = null,
    burst = 0,
    flight = 1;
  const events = new AbortController();
  const options = { signal: events.signal };
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight);
      if (grab)
        target
          .set(e.clientX - grab.x, grab.y - e.clientY)
          .multiplyScalar(2.9 / canvas.clientWidth)
          .clampLength(0, 1.2);
    },
    options,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      canvas.setPointerCapture(e.pointerId);
      grab = new THREE.Vector2(e.clientX, e.clientY);
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      if (target.length() > 0.52 && !control.paused) {
        burst = 1;
        flight = 0;
        launch.copy(target).normalize();
      }
      grab = null;
      target.set(0, 0);
    },
    options,
  );
  const resize = new ResizeObserver(() => {
    const size = Math.min(
      1000,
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
  const start = base.positions.slice(),
    fromColor = jelly.uniforms.tint.value.clone(),
    toColor = fromColor.clone();
  function render(now: number) {
    frame = requestAnimationFrame(render);
    const dt = Math.min(0.04, (now - last) / 1000);
    if (!visible || dt < 0.013) return;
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
      start.set(base.positions);
      fromColor.copy(jelly.uniforms.tint.value);
      toColor.set(role.color).convertLinearToSRGB();
    }
    if (progress < 1) {
      progress = paused ? 1 : Math.min(1, progress + dt * 1.65);
      const blend = 1 - (1 - progress) ** 3;
      const end = forms.get(role)?.positions ?? start;
      for (let i = 0; i < start.length; i++)
        base.positions[i] = start[i] + (end[i] - start[i]) * blend;
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      jelly.uniforms.tint.value.lerpColors(fromColor, toColor, blend);
    }
    if (pulse !== control.pulse) {
      pulse = control.pulse;
      velocity.y += 2.6;
      burst = 1;
    }
    velocity
      .addScaledVector(target, 130 * dt)
      .addScaledVector(spring, -130 * dt)
      .multiplyScalar(Math.exp(-10 * dt));
    spring.addScaledVector(velocity, dt);
    const entering = role === star && time < 0.42 && !paused;
    split = paused
      ? Number(control.split)
      : THREE.MathUtils.damp(split, Number(control.split || entering), 8, dt);
    const motion = paused ? 0 : 1;
    const bounce = Math.sin(time * 2.2) * motion;
    const stretch =
      motion *
      (spring.length() * 0.32 + Math.sin(progress * Math.PI * 2) * 0.12);
    group.scale
      .set(
        1 + stretch * (Math.abs(spring.x) > 0.3 ? 1 : -0.44),
        1 + stretch * (Math.abs(spring.y) > 0.3 ? 1 : -0.44),
        1,
      )
      .multiplyScalar(1 - 0.44 * split);
    group.position.set(
      spring.x * 0.35 * motion,
      bounce * 0.046 + spring.y * 0.35 * motion,
      0,
    );
    group.rotation.set(
      motion * (-0.12 * pointer.y + 0.08 * Math.sin(time)),
      motion * (0.38 * pointer.x + 0.17 * Math.sin(time * 1.4)),
      motion * (0.09 * bounce - 0.16 * spring.x),
    );
    face.position.set(pointer.x * 0.1 * motion, pointer.y * 0.1 * motion, 0);
    for (const eye of eyes)
      eye.scale.y = !paused && time % 4.2 > 4.05 ? 0.08 : 1;
    ring.visible = role === star;
    code.visible = role === coder;
    mouse.visible = role === operator;
    folder.visible = role === organizer;
    ring.rotation.z = 0.32 + 0.1 * bounce;
    burst = Math.max(0, burst - dt * 1.2);
    pearls.forEach((pearl, i) => {
      const a = i * 2.4 + time * 0.09 + 0.49;
      const r = 1.08 + 0.13 * Math.sin(i * 13 + time * 1.45) + burst * 0.12;
      pearl.position.set(Math.cos(a) * r, Math.sin(a) * r, Math.sin(i) * 0.6);
    });
    mini.forEach((part, i) => {
      const a = (i * Math.PI * 2) / 3 + time * 0.22;
      part.visible = split > 0.01;
      part.scale.setScalar(0.36 * split);
      part.position.set(Math.cos(a) * split, Math.sin(a) * split, 0.2);
      part.rotation.z = 0.18 * Math.sin(a);
    });
    flight = paused ? 1 : Math.min(1, flight + dt * 0.82);
    twin.visible = flight < 1;
    const arc = Math.sin(Math.PI * flight);
    twin.scale.setScalar(0.26 * arc);
    twin.position.set(
      launch.x * arc * 1.14,
      launch.y * arc * 0.96 + 0.24 * Math.sin(flight * Math.PI * 2),
      0.55,
    );
    twin.rotation.z = flight * Math.PI * 2;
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
    renderer.dispose();
  };
}
