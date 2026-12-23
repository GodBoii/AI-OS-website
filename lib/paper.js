import { illustrate } from "./paperInk";
import { createPencil, playPaperSound, preparePaperAudio, stopPaperSound } from "./paperSounds";
export const pages = [
  ["Overview", "Meet Aetheria AI", "/why-aetheria"],
  ["Workspaces", "Chat, code and computer use", "/workspaces"],
  ["Plugins", "Connect your favorite tools", "/for-you"],
  ["Download", "Get Aetheria on your device", "/download"],
  ["Changelog", "Read the release notes", "/changelog"],
  ["Pricing", "Compare plans", "/pricing"],
  ["Contact", "Get in touch", "/contact"],
  ["Privacy", "How your data is handled", "/privacy-policy"],
];
// Replay the same drawing commands used for the static illustrations. Small
// stipple dots carry less time than contour strokes or the planet stalls.
function sketch(canvas, id) {
  const queue = [];
  let length = 0;
  let cursor = 0;
  illustrate(canvas, id, (paint, weight) => {
    length += weight;
    queue.push({ paint, end: length });
  });
  return (fraction) => {
    const before = queue[cursor - 1]?.end ?? 0;
    while (cursor < queue.length && queue[cursor].end <= length * fraction)
      queue[cursor++].paint();
    return (queue[cursor - 1]?.end ?? 0) - before;
  };
}

function introduce(root, lines, tiles, reduced) {
  if (reduced.matches) {
    delete root.dataset.intro;
    tiles.forEach((tile, i) => illustrate(tile.firstElementChild, i));
    return () => {};
  }
  root.dataset.intro = "logo";
  const drawings = [];
  const pencil = createPencil();
  const sound = root.querySelector("#hear-sketch");
  const ctx = preparePaperAudio();
  const logoDuration = 550;
  const lineDuration = 2600;
  const sketchStart = logoDuration + lineDuration;
  const stagger = 85;
  const duration = 1450;
  const sketchEnd = sketchStart + duration + stagger * (tiles.length - 1);
  const start = performance.now();
  const events = ["pointerdown", "keydown", "focusin", "click"];
  let frame;
  function finish(event) {
    if (event?.target instanceof Node && sound.contains(event.target) &&
        (event.type !== "keydown" || ["Enter", " "].includes(event.key))) return;
    if (event?.key === "Tab" && !sound.hidden) return;
    cancelAnimationFrame(frame);
    stopPaperSound();
    sound.hidden = true;
    sound.onclick = null;
    tiles.forEach((tile, i) => {
      if (drawings[i]) drawings[i](1);
      else illustrate(tile.firstElementChild, i);
    });
    lines.forEach((line) => line.removeAttribute("stroke-dashoffset"));
    delete root.dataset.intro;
    events.forEach((type) => root.removeEventListener(type, finish, true));
    reduced.removeEventListener("change", finish);
    drawings.length = 0;
  }
  function tick(now) {
    const elapsed = now - start;
    const blocked = ctx?.state === "suspended" && elapsed >= 200 && elapsed < sketchStart;
    if (sound.hidden === blocked) sound.hidden = !blocked;
    const ink = Math.min(1, Math.max(0, (elapsed - logoDuration) / lineDuration));
    // Build one replay queue per frame while the logo is on screen.
    while (drawings.length < tiles.length) {
      const i = drawings.length;
      drawings.push(sketch(tiles[i].firstElementChild, i));
      if (elapsed < sketchStart) break;
    }
    if (ink > 0 && ink < 1) {
      const offset = 1 - ink * ink * (3 - 2 * ink);
      lines.forEach((line) => line.setAttribute("stroke-dashoffset", offset));
    } else if (ink === 1) {
      if (root.dataset.intro === "logo") {
        lines.forEach((line) => line.removeAttribute("stroke-dashoffset"));
        root.dataset.intro = "sketch";
      }
      let weight = 0;
      drawings.forEach((draw, i) => {
        weight += draw((elapsed - sketchStart - i * stagger) / duration);
      });
      pencil(weight, sketchEnd - elapsed);
    }
    if (elapsed >= sketchEnd) finish();
    else frame = requestAnimationFrame(tick);
  }
  sound.onclick = () => preparePaperAudio(true);
  events.forEach((type) => root.addEventListener(type, finish, true));
  reduced.addEventListener("change", finish);
  frame = requestAnimationFrame(tick);
  return (event) => {
    if (root.dataset.intro) finish(event);
  };
}

export function mountPaper(root) {
  const $ = (s) => root.querySelector(s),
    star = $("#star"),
    menu = $("#menu");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    page = 0,
    busy = false,
    turn = 0;
  const tiles = [],
    areas = [],
    lines = [];
  function svgPath(group) {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    $(group).append(p);
    return p;
  }
  function light(i, on) {
    if (busy) on = false;
    for (const el of [areas[i], tiles[i]]) el.classList.toggle("lit", on);
  }
  for (let i = 0; i < 4; i++) {
    const b = $("#items").children[i];
    tiles.push(b);
    areas.push(svgPath("#areas"));
    const link = document.createElementNS("http://www.w3.org/2000/svg", "a");
    link.setAttribute("href", b.getAttribute("href"));
    link.setAttribute("tabindex", "-1");
    areas[i].replaceWith(link);
    link.append(areas[i]);
    link.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      b.click();
    };
    lines.push(svgPath("#lines"));
    lines[i].setAttribute("pathLength", "1");
    for (const el of [b, areas[i]]) {
      el.onpointerenter = () => light(i, true);
      el.onpointerleave = () => light(i, false);
    }
  }
  const front = tiles.map((tile) => tile.firstElementChild);
  const reverse = [];
  function prepareReverse() {
    const i = reverse.length;
    const canvas = front[i].cloneNode(false);
    canvas.style.display = "none";
    illustrate(canvas, i + 4);
    front[i].after(canvas);
    reverse.push(canvas);
  }
  function populate() {
    tiles.forEach((b, i) => {
      const id = page * 4 + i;
      b.href = pages[id][2];
      areas[i].parentNode.setAttribute("href", b.href);
      b.querySelector("span").textContent = pages[id][0];
      b.querySelector("small").textContent = pages[id][1];
      front[i].style.display = page ? "none" : "";
      reverse[i].style.display = page ? "" : "none";
    });
    root.querySelectorAll("footer button").forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === page)),
    );
    star.setAttribute("aria-label", "Show page " + (2 - page));
  }
  // Shared cubic segments keep the clickable paper edges exactly aligned with the ink.
  let w, h, r;
  function resize() {
    w = root.clientWidth;
    h = root.clientHeight;
    r = star.offsetWidth / 2;
    layout(true);
  }
  function layout(updateAreas = false) {
    const x = w / 2, y = h / 2;
    star.style.transform = `translate(-50%, -50%) rotate(${turn * 180}deg)`;
    const ends = [
      [x + w * 0.022, 0],
      [w, y - h * 0.026],
      [x - w * 0.022, h],
      [0, y + h * 0.024],
    ];
    const curves = ends.map(([ex, ey], i) => {
      const vertical = i % 2 === 0,
        dist = vertical ? Math.abs(ey - y) : Math.abs(ex - x);
      const amp =
        Math.min((dist - r) * 0.23, vertical ? w * 0.065 : h * 0.062) *
        (1 + 0.18 * Math.cos(turn * Math.PI * 2 + i));
      const point = (t, a) => [
        x +
          (ex - x) * t +
          (vertical ? a * amp : Math.sign(ex - x) * r * (1 - t)),
        y +
          (ey - y) * t +
          (vertical ? Math.sign(ey - y) * r * (1 - t) : a * amp),
      ];
      const sign = [-1, 1, 1, -1][i];
      const a = point(0.37, sign * (i === 2 ? 0.64 : 1)),
        b = point(0.63, -sign * 1.15);
      const start = [x + [0, r, 0, -r][i], y + [-r, 0, r, 0][i]];
      const lead = point(0.16, 0);
      if (vertical) lead[0] = x;
      else lead[1] = y;
      const mid = point(0.52, 0);
      const d =
        "M" +
        start +
        " C" +
        lead +
        " " +
        a +
        " " +
        mid +
        " S" +
        b +
        " " +
        [ex, ey];
      lines[i].setAttribute("d", d);
      return { start, lead, a, b, mid, end: [ex, ey], d };
    });
    // Hit regions only need the resting geometry. A half-turn returns the
    // curves to their initial shape.
    if (!updateAreas) return;
    // Order around the star is top-right, bottom-right, bottom-left, top-left.
    [1, 3, 2, 0].forEach((id, i) => {
      const a = curves[i],
        b = curves[(i + 1) % 4];
      const corner = [
        [w, 0],
        [w, h],
        [0, h],
        [0, 0],
      ][i];
      areas[id].setAttribute(
        "d",
        a.d +
          " L" +
          corner +
          " " +
          b.end +
          " C" +
          b.b +
          " " +
          [2 * b.mid[0] - b.a[0], 2 * b.mid[1] - b.a[1]] +
          " " +
          b.mid +
          " C" +
          b.a +
          " " +
          b.lead +
          " " +
          b.start +
          " L" +
          [x, y] +
          "Z",
      );
    });
  }
  function animateFrame(step, ms) {
    return new Promise((resolve) => {
      if (reduced.matches) {
        step(1);
        resolve();
        return;
      }
      step(0);
      const start = performance.now();
      function tick(now) {
        const t = reduced.matches ? 1 : Math.min(1, (now - start) / ms);
        step(ease(clamp(t)));
        if (t < 1) frame = requestAnimationFrame(tick);
        else resolve();
      }
      frame = requestAnimationFrame(tick);
    });
  }
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => t * t * (3 - 2 * t);

  async function flip(direction = 1, duration = 610) {
    if (busy) return;
    playPaperSound("turn", duration);
    busy = true;
    tiles.forEach((_, i) => light(i, false));
    let changed = false;
    const start = turn;
    await animateFrame((t) => {
      turn = start + direction * t;
      // Spread the first turn's ink over the outgoing frames. Later turns
      // only switch which side is visible.
      if (reverse.length < tiles.length) prepareReverse();
      if (!changed && t >= 0.5) {
        while (reverse.length < tiles.length) prepareReverse();
        page = 1 - page;
        const as = location.pathname + location.search + (page ? "#2" : "");
        history.replaceState({ ...history.state, as }, "", as);
        populate();
        changed = true;
      }
      tiles.forEach((tile, i) => {
        const order = direction > 0 ? i : 3 - i;
        const phase = changed ? 2 * t - 1 : 2 * t;
        const amount = ease(clamp((phase - order * 0.045) / 0.865));
        const offset = changed ? 1 - amount : -amount;
        tile.style.opacity = changed ? amount : 1 - amount;
        tile.style.translate = direction * offset * 28 + "px 0";
      });
      layout(t === 1);
    }, duration);
    busy = false;
  }
  star.onclick = () => flip();
  root.querySelectorAll("footer button").forEach((b, i) => {
    b.onclick = () => { if (page !== i) flip(i - page); };
  });
  function keydown(e) {
    if (root.dataset.intro) finishIntro(e);
    if (document.querySelector("dialog[open]") || e.defaultPrevented) return;
    if (
      menu.hidden &&
      ["ArrowRight", "ArrowLeft"].includes(e.key) &&
      !e.repeat
    )
      flip(e.key === "ArrowRight" ? 1 : -1);
  }
  window.addEventListener("keydown", keydown);
  window.addEventListener("resize", resize);
  resize();
  const width = Math.min(900, Math.max(450,
    Math.ceil(front[0].offsetWidth * 1.7 * Math.max(1.5, window.devicePixelRatio) / 5) * 5));
  for (const canvas of front) {
    canvas.width = width;
    canvas.height = width * 3 / 5;
  }
  const second = location.hash === "#2";
  const finishIntro = introduce(root, lines, tiles, reduced);
  if (second) {
    finishIntro();
    while (reverse.length < tiles.length) prepareReverse();
    page = 1;
    populate();
  }

  return () => {
    finishIntro();
    reverse.forEach((canvas) => canvas.remove());
    front.forEach((canvas) => { canvas.style.display = ""; });
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("resize", resize);
    $("#lines").replaceChildren();
    $("#areas").replaceChildren();
  };
}
