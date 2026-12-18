type Body = {
  node: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
};

function collide(a: Body, b: Body, diameter: number, held: Body | null) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  if (Math.abs(dx) >= diameter || Math.abs(dy) >= diameter) return;
  const distance = Math.hypot(dx, dy);
  if (!distance || distance >= diameter) return;
  const nx = dx / distance,
    ny = dy / distance;
  const wa = a === held ? 0 : 1,
    wb = b === held ? 0 : 1;
  const correction = (diameter - distance) / (wa + wb);
  a.x -= nx * correction * wa;
  a.y -= ny * correction * wa;
  b.x += nx * correction * wb;
  b.y += ny * correction * wb;
  const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (speed >= 0) return;
  const impulse = (-speed * (speed < -60 ? 1.7 : 1)) / (wa + wb);
  a.vx -= nx * impulse * wa;
  a.vy -= ny * impulse * wa;
  b.vx += nx * impulse * wb;
  b.vy += ny * impulse * wb;
}

export function dropIcons(box: HTMLElement) {
  const nodes = Array.from(box.querySelectorAll<HTMLElement>("[data-icon]"));
  const width = box.clientWidth,
    height = box.clientHeight;
  const columns = Math.ceil(Math.sqrt((nodes.length * width) / height));
  const rows = Math.ceil(nodes.length / columns);
  const diameter = Math.min(54, width / columns, height / rows) * 0.95;
  const radius = diameter / 2;
  const bodies = nodes.map((node, i) => {
    node.style.width = diameter + "px";
    return {
      node,
      x: (((i % columns) + 0.5) * width) / columns,
      y: ((Math.floor(i / columns) + 0.5) * height) / rows,
      vx: Math.random() * 600 - 300,
      vy: -Math.random() * 440,
      angle: 0,
    };
  });
  let held: Body | null = null,
    pointer = -1,
    lastMove = 0,
    frame = 0,
    last = 0,
    until = 0;
  const control = new AbortController();
  const { signal } = control;
  const limit = (n: number) => Math.max(-1500, Math.min(1500, n));
  function step(dt: number) {
    for (const body of bodies) {
      if (body === held) continue;
      body.vy += dt * 1120;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.angle += (body.vx * dt) / diameter;
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        for (let j = i + 1; j < bodies.length; j++)
          collide(b, bodies[j], diameter, held);
        if (b === held) continue;
        if (b.x < radius || b.x > width - radius) {
          b.vx *= -0.8;
          b.x = Math.max(radius, Math.min(width - radius, b.x));
        }
        if (b.y < radius) {
          b.y = radius;
          b.vy = Math.abs(b.vy) * 0.7;
        }
        if (b.y > height - radius) {
          b.y = height - radius;
          b.vy = b.vy > 40 ? -b.vy * 0.65 : 0;
          b.vx *= 0.97;
        }
      }
    }
  }
  function paint(now: number) {
    const elapsed = Math.min(0.04, (now - last) / 1000);
    last = now;
    for (let i = 0; i < 4; i++) step(elapsed / 4);
    for (const { node, x, y, angle } of bodies) {
      node.style.transform =
        "translate3d(" +
        (x - radius) +
        "px," +
        (y - radius) +
        "px,0) rotate(" +
        angle +
        "rad)";
    }
    frame = now < until ? requestAnimationFrame(paint) : 0;
  }
  function wake() {
    until = performance.now() + 5000;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(paint);
    }
  }
  box.addEventListener(
    "pointerdown",
    (e) => {
      if (held || e.button !== 0) return;
      const hit = bodies.find(
        (b) => e.target instanceof Node && b.node.contains(e.target),
      );
      if (!hit) return;
      held = hit;
      pointer = e.pointerId;
      box.setPointerCapture(pointer);
      lastMove = e.timeStamp;
      hit.vx = hit.vy = 0;
      wake();
    },
    { signal },
  );
  box.addEventListener(
    "pointermove",
    (e) => {
      if (!held || e.pointerId !== pointer) return;
      const rect = box.getBoundingClientRect();
      const x = Math.max(
        radius,
        Math.min(width - radius, e.clientX - rect.left),
      );
      const y = Math.max(
        radius,
        Math.min(height - radius, e.clientY - rect.top),
      );
      const dt = Math.max(8, e.timeStamp - lastMove) / 1000;
      held.vx = limit((x - held.x) / dt);
      held.vy = limit((y - held.y) / dt);
      held.x = x;
      held.y = y;
      lastMove = e.timeStamp;
      wake();
    },
    { signal },
  );
  box.addEventListener(
    "lostpointercapture",
    (e) => {
      if (!held || e.pointerId !== pointer) return;
      if (e.timeStamp - lastMove > 100) held.vx = held.vy = 0;
      held = null;
      wake();
    },
    { signal },
  );
  wake();
  return () => {
    control.abort();
    cancelAnimationFrame(frame);
  };
}
