// Seeded pen strokes in a 300 × 180 illustration space.
export function illustrate(canvas, id, record) {
  const c = canvas.getContext("2d"),
    ink = "#201f1b",
    paper = "#faf9f4",
    pi = Math.PI;
  if (!c) return;
  c.setTransform(canvas.width / 300, 0, 0, canvas.height / 180, 0, 0);
  c.clearRect(0, 0, 300, 180);
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.lineJoin = c.lineCap = "round";
  let seed = 83;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Queue strokes and their canvas state together for the opening sketch.
  // Other pages paint immediately, without retaining a replay buffer.
  const paint = record || ((operation) => operation());
  function draw(path, w = 1, fill, weight = w ? 1 : 0.08) {
    const p = typeof path === "string" ? new Path2D(path) : path;
    paint(() => {
      if (fill) {
        if (fill !== ink) c.fillStyle = fill;
        c.fill(p);
        if (fill !== ink) c.fillStyle = ink;
      }
      if (w) {
        c.lineWidth = w;
        c.stroke(p);
      }
    }, weight);
    return p;
  }
  function line(x, y, a, b, w = 0.7) {
    const path = new Path2D();
    path.moveTo(x, y);
    path.lineTo(a, b);
    draw(path, w);
  }
  function oval(x, y, r, h = r, w = 1, f) {
    let p = new Path2D();
    p.ellipse(x, y, r, h, 0, 0, pi * 2);
    return draw(p, w, f);
  }
  function spark(x, y, r) {
    draw(
      "M" +
        x +
        " " +
        (y - r) +
        "q1 " +
        (r - 1) +
        " " +
        r +
        " " +
        r +
        "q-" +
        (r - 1) +
        " 1 -" +
        r +
        " " +
        r +
        "q-1 -" +
        (r - 1) +
        " -" +
        r +
        " -" +
        r +
        "q" +
        (r - 1) +
        " -1 " +
        r +
        " -" +
        r,
      0,
      ink,
    );
  }
  function hatch(p, step = 3) {
    paint(() => c.save(), 0);
    paint(() => c.clip(p), 0);
    for (let x = -200; x < 310; x += step)
      line(x, 180, x + 148 + rand() * 4, 0, 0.4 + rand());
    paint(() => c.restore(), 0);
  }
  function sky() {
    for (const s of [
      [65, 49, 8],
      [206, 19, 5],
      [245, 93, 10],
      [100, 144, 5],
      [223, 136, 4],
      [109, 23, 3],
    ])
      spark(...s);
    for (let i = 0; i < 45; i++)
      oval(47 + 210 * rand(), 20 + 127 * rand(), rand() * 0.95, 0.82, 0, ink);
  }
  if (id === 0) {
    // Sunrise and overlapping ridgelines
    for (let i = 0; i < 80; i++) {
      let t = (pi * i) / 79,
        r = 35 + rand() * 10,
        R = 52 + rand() * 22;
      line(
        177 + r * Math.cos(t),
        85 - r * Math.sin(t),
        177 + R * Math.cos(t),
        85 - R * Math.sin(t),
        0.56,
      );
    }
    oval(177, 85, 30, 30, 1.3, ink);
    function ridge(points) {
      let a = [];
      for (let j = 2; j < points.length; j += 2) {
        let [x, y, u, v] = points.slice(j - 2, j + 2);
        for (let k = x; k < u; k += 1.5)
          a.push([
            k,
            y +
              ((v - y) * (k - x)) / (u - x) +
              rand() * 4 +
              2 * Math.sin(k * 0.43),
          ]);
      }
      draw(
        "M" + a.join("L") + "L" + a.at(-1)[0] + " 143H" + points[0] + "Z",
        1.2,
        paper,
      );
      a.forEach(([x, y], i) => {
        let shade = a[Math.max(0, i - 5)][1] < y;
        for (let j = 0; j < (shade ? 4 : 1); j++) {
          let d = Math.min(142 - y, rand() * (shade ? 58 : 21));
          const path = new Path2D();
          const bend = x - d * 0.58 + rand() * 3;
          path.moveTo(x, y);
          path.lineTo(x - d * 0.4, y + d * 0.5);
          path.lineTo(bend, y + d * 0.76);
          path.lineTo(bend - d * 0.27, y + d);
          draw(path, shade ? 0.78 : 0.5);
        }
      });
    }
    ridge([35, 139, 92, 76, 111, 96, 136, 53, 179, 108, 213, 75, 268, 139]);
    ridge([
      22, 141, 69, 107, 83, 115, 119, 87, 155, 129, 200, 101, 213, 112, 233, 99,
      280, 141,
    ]);
    for (let i = 0; i < 54; i++) {
      let y = 142 + rand() * 22,
        x = 150 + (rand() - 0.5) * (165 - y) * 10;
      line(x - 15, y, x + rand() * 44, y, 0.36 + rand());
    }
    draw(
      "M55 69q7 -2 11 3q2 -7 11 -9 M79 50q5 -1 8 3q1 -5 6 -6 M42 85q6 -1 8 3q2 -5 8 -6",
      1.45,
    );
  } else if (id === 1) {
    sky();
    paint(() => c.save(), 0);
    paint(() => c.translate(150, 88), 0);
    paint(() => c.rotate(-0.36), 0);
    for (let r = 76; r < 119; r += 3) oval(0, 0, r, r * 0.17, rand() * 1.3);
    let globe = oval(0, 0, 63, 63, 1.5, paper);
    paint(() => c.save(), 0);
    paint(() => c.clip(globe), 0);
    for (let y = -62; y < 70; y += 1.22) {
      let x = -Math.sqrt(3969 - Math.min(3969, y * y)) + rand() * 13;
      draw(
        "M" + x + " " + y + "Q0 " + (y + 22) + " 70 " + y,
        rand() * 0.78 + 0.22 + Math.sin(y * 0.4) * 0.23,
      );
    }
    // Keep batches short enough for the progressive sketch and pencil audio.
    let dots = new Path2D(), count = 0;
    for (let i = 0; i < 7800; i++) {
      let x = rand() * 126 - 63,
        y = rand() * 126 - 63;
      if (x + y * 0.55 <= rand() * 83 - 29) continue;
      const radius = rand() * 1.18;
      dots.moveTo(x + radius, y);
      dots.ellipse(x, y, radius, 0.76, 0, 0, pi * 2);
      if (++count === 24) {
        draw(dots, 0, ink, count * 0.08);
        dots = new Path2D();
        count = 0;
      }
    }
    if (count) draw(dots, 0, ink, count * 0.08);
    paint(() => c.restore(), 0);
    for (let r = 74; r < 120; r += 2.5) {
      let p = new Path2D();
      p.ellipse(0, 0, r, r * 0.18, 0, 0, pi);
      draw(p, 1.8, paper);
      draw(p, 0.35 + rand() * 0.95);
    }
    paint(() => c.restore(), 0);
  } else if (id === 2) {
    // Botanical specimen
    draw(
      "M91 170Q168 121 171 55 M143 120Q155 94 209 83 M130 135Q110 104 103 84 M112 154Q145 143 192 145",
      2,
    );
    function leaf(x, y, t, l, w) {
      paint(() => c.save(), 0);
      paint(() => c.translate(x, y), 0);
      paint(() => c.rotate(t), 0);
      draw(
        "M0 0Q" +
          -w * 2 +
          " " +
          -l * 0.62 +
          " 0 -" +
          l +
          "Q" +
          w * 1.8 +
          " " +
          -l * 0.46 +
          " 0 0",
        1.15,
        paper,
      );
      for (let i = 0; i < 38; i++) {
        let f = rand(),
          a = (rand() - 0.53) * w * 3.3;
        const vein = new Path2D();
        vein.moveTo(0, 0);
        vein.quadraticCurveTo(a, -l * 0.56, a * f * (1 - f) * 1.4, -l * f);
        draw(vein, 0.49);
      }
      paint(() => c.restore(), 0);
    }
    leaf(126, 134, -0.87, 80, 13);
    leaf(110, 156, -1.45, 58, 9);
    leaf(147, 144, 1.44, 70, 10);
    leaf(161, 98, 0.6, 54, 9);
    leaf(180, 92, 1.42, 67, 12);
    leaf(114, 113, -0.12, 58, 9);
    leaf(148, 116, 1.22, 43, 8);
    for (let j = 0; j < 19; j++)
      leaf(172, 55, j * 2.4, 30 + rand() * 23, 6 + rand() * 4);
    oval(172, 55, 12, 10, 1, ink);
    for (let i = 0; i < 68; i++)
      oval(164 + 16 * rand(), 49 + 12 * rand(), 0.65, 0.7, 0, paper);
    spark(67, 61, 6);
    spark(233, 39, 8);
  } else if (id === 3) {
    paint(() => c.setLineDash([5, 5]), 0);
    draw("M14 122C67 184 128 116 80 109C36 102 64 194 145 125", 1.4);
    paint(() => c.setLineDash([]), 0);
    draw("M56 78L264 22L201 151L148 116L120 147L111 97Z", 1.7, paper);
    hatch(draw("M111 97L264 22L132 108L120 147Z", 1.3), 2);
    draw("M120 147L132 108L148 116Z", 1, ink);
    draw("M132 108L264 22M132 108L201 151", 1.6);
    for (let i = 0; i < 33; i++)
      line(
        200 + i * 0.65,
        148 - i * 1.32,
        198 + i * 0.62 - rand() * 9,
        142 - i * 1.26 - rand() * 9,
        0.48,
      );
    draw("M66 95l-31 10M89 99l-17 6M191 159l-16 9", 1);
    spark(113, 34, 8);
    spark(237, 120, 6);
  } else {
    sky();
    if (id === 4) {
      for (let j = 0; j < 4; j++) {
        let y = 119 - 24 * j;
        hatch(draw("M88 " + y + "l82 -20 46 12 -80 23 -48 -15Z", 1, paper), 5);
        draw("M88 " + y + "l48 15 80 -23v18l-80 23 -48 -15Z", 1.5, paper);
        draw("M88 " + y + "l48 15v18l-48 -15Z", 1, ink);
        for (let k = 3; k < 18; k += 3)
          line(139, y + 15 + k, 212, y - 6 + k, 0.5);
      }
    } else if (id === 5) {
      for (let i = 0; i < 7; i++) {
        let y = 134 - i * 13;
        hatch(draw("M91 " + y + "v12a59 14 0 0 0 118 0v-12Z", 1, paper));
        oval(150, y, 59, 14, 1.3, paper);
        oval(150, y, 49, 10);
      }
    } else if (id === 6) {
      hatch(draw("M70 48H230V144H70Z", 2, paper), 6);
      draw("M70 144L150 80L230 144Z M70 48L150 112L230 48Z", 2, paper);
      spark(150, 108, 14);
    } else {
      for (let i = 0; i < 90; i++) {
        let t = (i * pi) / 45,
          r = 58 + rand() * 21;
        line(
          150 + 43 * Math.sin(t),
          90 + 43 * Math.cos(t),
          150 + r * Math.sin(t),
          90 + r * Math.cos(t),
          rand() * 1.6,
        );
      }
      hatch(oval(150, 90, 39, 39, 2, paper));
      spark(150, 90, 36);
    }
  }
}
