import { illustrate } from "./paperInk";
import { createPencil, playPaperSound, preparePaperAudio, stopPaperSound } from "./paperSounds";
export const pages = [
  [
    "Overview",
    "Meet Aetheria AI",
    "Bring chat, code and desktop tasks together in one workspace. Ask Aetheria to plan a task, review the steps and follow along as it works.",
    "Why Aetheria",
    "/why-aetheria",
  ],
  [
    "Workspaces",
    "Chat, code and computer use",
    "Start with a question in Chat, edit a project in Code, or switch to Computer to work with desktop apps.",
    "Explore workspaces",
    "/workspaces",
  ],
  [
    "Plugins",
    "Connect your favorite tools",
    "Connect the apps you use for files, messages and scheduling so Aetheria can work with them in the same conversation.",
    "Browse plugins",
    "/for-you",
  ],
  [
    "Download",
    "Get Aetheria on your device",
    "Choose a build for Windows, Linux or Android and take your workspace with you.",
    "Choose your platform",
    "/download",
  ],
  [
    "Changelog",
    "Read the release notes",
    "Follow new features, improvements and fixes across Aetheria releases.",
    "Read updates",
    "/changelog",
  ],
  [
    "Pricing",
    "Compare plans",
    "Compare what each plan includes and find one that fits the way you work.",
    "View plans",
    "/pricing",
  ],
  [
    "Contact",
    "Get in touch",
    "Have an idea, a question or a problem to report? Reach out to the Aetheria team.",
    "Contact us",
    "/contact",
  ],
  [
    "Privacy",
    "How your data is handled",
    "Read about the information Aetheria collects, how it is used and your choices about your data.",
    "Read privacy policy",
    "/privacy-policy",
  ],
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
    menu = $("#menu"),
    detail = $("section");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    page = 0,
    active = -1,
    busy = false,
    progress = 0,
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
    if (busy || active >= 0) on = false;
    for (const el of [areas[i], tiles[i]]) el.classList.toggle("lit", on);
  }
  function previewSection(event, id) {
    // Leave modified clicks to the browser so links can open in a new tab.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openItem(id);
  }
  for (let i = 0; i < 4; i++) {
    const b = $("#items").children[i];
    tiles.push(b);
    areas.push(svgPath("#areas"));
    lines.push(svgPath("#lines"));
    lines[i].setAttribute("pathLength", "1");
    for (const el of [b, areas[i]]) {
      el.onclick = (event) => previewSection(event, i + page * 4);
      el.onpointerenter = () => light(i, true);
      el.onpointerleave = () => light(i, false);
    }
  }
  const front = tiles.map((tile) => tile.firstElementChild);
  const reverse = [];
  const drawing = (i) => page ? reverse[i] : front[i];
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
      b.href = pages[id][4];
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
    if (travel) measureTravel();
    layout(active < 0 && !busy);
  }
  function layout(updateAreas = false) {
    const p = progress;
    const x = w * (0.5 + (active % 2 ? -0.405 : 0.405) * p),
      y = h * (0.5 + (active < 2 ? 0.35 : -0.35) * p);
    star.style.transform = `translate(-50%, -50%) translate(${x-w/2}px, ${y-h/2}px) rotate(${turn * 180}deg)`;
    const ends = [
      [x + w * 0.022 * (1 - p), 0],
      [w, y - h * 0.026 * (1 - p)],
      [x - w * 0.022 * (1 - p), h],
      [0, y + h * 0.024 * (1 - p)],
    ];
    const curves = ends.map(([ex, ey], i) => {
      const vertical = i % 2 === 0,
        dist = vertical ? Math.abs(ey - y) : Math.abs(ex - x);
      const amp =
        Math.min((dist - r) * 0.23, vertical ? w * 0.065 : h * 0.062) *
        ((1 - 0.65 * p) *
          (1 +
            0.42 * Math.sin(p * Math.PI * 3 + i) * Math.sin(p * Math.PI) +
            0.18 * Math.cos(turn * Math.PI * 2 + i)));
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
    // curves to their initial shape, and expanded sections disable hit testing.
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
  const footer = $("footer");
  const art = $("section canvas");
  const captions = [...detail.children].filter((el) => el !== art);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => t * t * (3 - 2 * t);

  async function flip(direction = 1, duration = 610) {
    if (busy || active >= 0) return;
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

  // Move the original drawing between its two printed positions. Measure once
  // per layout, keeping the ink and the paper on the same animation clock.
  let travel;
  function measureTravel() {
    const tile = tiles[active];
    const canvas = drawing(active);
    const from = tile.getBoundingClientRect();
    const to = art.getBoundingClientRect();
    travel = {
      x: to.left + to.width / 2 - (from.left + from.width / 2),
      y: to.top + to.height / 2 - (from.top + canvas.offsetTop + canvas.offsetHeight / 2),
      scale: to.width / canvas.offsetWidth,
    };
  }
  async function unfold(opening) {
    const duration = opening ? 660 : 510;
    playPaperSound(opening ? "expand" : "return", duration);
    const tile = tiles[active];
    const canvas = drawing(active);
    const labels = [tile.querySelector("strong"), tile.querySelector("small")];
    detail.hidden = footer.hidden = false;
    detail.inert = footer.inert = true;
    detail.scrollTop = 0;
    detail.classList.add("moving");
    art.style.visibility = "hidden";
    tile.style.opacity = 1;
    tile.style.zIndex = 1;
    measureTravel();
    await animateFrame((t) => {
      progress = opening ? t : 1 - t;
      const p = progress;
      const opacity = 1 - ease(clamp(p / 0.34));
      footer.style.opacity = opacity;
      labels.forEach((el) => (el.style.opacity = opacity));
      tiles.forEach((el, i) => {
        if (i === active) return;
        el.style.opacity = opacity;
        el.style.translate = (i % 2 ? 1 : -1) * (1 - opacity) * 18 + "px 0";
      });
      canvas.style.translate = travel.x * p + "px " + travel.y * p + "px";
      canvas.style.scale = 1 + (travel.scale - 1) * p;
      captions.forEach((el, i) => {
        const amount = ease(clamp((p - 0.47 - i * 0.065) / 0.33));
        el.style.opacity = amount;
        el.style.translate = "0 " + (1 - amount) * 14 + "px";
      });
      layout(!opening && t === 1);
    }, duration);
    detail.classList.remove("moving");
    travel = null;
    tile.style.opacity = opening ? 0 : 1;
    tile.style.zIndex = canvas.style.translate = canvas.style.scale = "";
    art.style.visibility = "";
    detail.hidden = detail.inert = !opening;
    footer.hidden = footer.inert = opening;
  }
  async function openItem(id) {
    if (busy || (active >= 0 && id === page * 4 + active)) return;
    if (active >= 0) await collapse();
    const nextPage = Math.floor(id / 4);
    if (page !== nextPage) await flip(nextPage - page, 340);
    busy = true;
    active = id % 4;
    tiles.forEach((b, i) => {
      light(i, false);
      b.inert = true;
      b.style.translate = "";
    });
    $("#areas").style.pointerEvents = "none";
    star.setAttribute("aria-label", "Return to all sections");
    const [title, , copy, label, url] = pages[id];
    $("h1").textContent = title;
    $("section p").textContent = copy;
    $("section a").textContent = label;
    $("section a").href = url;
    const context = art.getContext("2d");
    context?.clearRect(0, 0, art.width, art.height);
    context?.drawImage(drawing(active), 0, 0, art.width, art.height);
    await unfold(true);
    $("#back").focus({ preventScroll: true });
    busy = false;
  }
  async function collapse() {
    if (busy || active < 0) return;
    busy = true;
    await unfold(false);
    const prev = active;
    active = -1;
    $("#areas").style.pointerEvents = "";
    tiles.forEach((b) => (b.inert = false));
    star.setAttribute("aria-label", "Show page " + (2 - page));
    tiles[prev].focus({ preventScroll: true });
    busy = false;
  }
  root
    .querySelectorAll("[data-section]")
    .forEach((b, i) => (b.onclick = (event) => previewSection(event, i)));
  $("#back").onclick = collapse;
  star.onclick = () => (active < 0 ? flip() : collapse());
  root.querySelectorAll("footer button").forEach((b, i) => {
    b.onclick = () => { if (page !== i) flip(i - page); };
  });
  function keydown(e) {
    if (root.dataset.intro) finishIntro(e);
    if (document.querySelector("dialog[open]") || e.defaultPrevented) return;
    if (e.key === "Escape") {
      if (menu.hidden) collapse();
    } else if (
      menu.hidden &&
      ["ArrowRight", "ArrowLeft"].includes(e.key) &&
      !e.repeat
    )
      flip(e.key === "ArrowRight" ? 1 : -1);
  }
  window.addEventListener("keydown", keydown);
  window.addEventListener("resize", resize);
  resize();
  // Allow for the larger preview and oversample thin strokes on 1x screens.
  const width = Math.min(900, Math.max(450,
    Math.ceil(front[0].offsetWidth * 1.7 * Math.max(1.5, window.devicePixelRatio) / 5) * 5));
  for (const canvas of [...front, art]) {
    canvas.width = width;
    canvas.height = width * 3 / 5;
  }
  const finishIntro = introduce(root, lines, tiles, reduced);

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
