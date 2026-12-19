import { illustrate } from "./paperInk";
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
    for (const el of [b, areas[i]]) {
      el.onclick = (event) => previewSection(event, i + page * 4);
      el.onpointerenter = () => light(i, true);
      el.onpointerleave = () => light(i, false);
    }
  }
  function populate() {
    tiles.forEach((b, i) => {
      const id = page * 4 + i;
      b.href = pages[id][4];
      b.querySelector("span").textContent = pages[id][0];
      b.querySelector("small").textContent = pages[id][1];
      illustrate(b.firstChild, id);
    });
    $("footer span").textContent = "0" + (page + 1);
    star.setAttribute("aria-label", "Show page " + (2 - page));
  }
  // Shared cubic segments keep the clickable paper edges exactly aligned with the ink.
  function layout() {
    const w = root.clientWidth,
      h = root.clientHeight,
      p = progress;
    const x = w * (0.5 + (active % 2 ? -0.405 : 0.405) * p),
      y = h * (0.5 + (active < 2 ? 0.35 : -0.35) * p);
    const r = star.offsetWidth / 2;
    star.style.left = x + "px";
    star.style.top = y + "px";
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
  function animateFrame(step, ms = 880) {
    return new Promise((resolve) => {
      const start = performance.now();
      function tick(now) {
        const t = reduced.matches ? 1 : Math.min(1, (now - start) / ms);
        step(t * t * (3 - 2 * t));
        if (t < 1) frame = requestAnimationFrame(tick);
        else resolve();
      }
      frame = requestAnimationFrame(tick);
    });
  }
  function reveal(el) {
    if (!reduced.matches)
      el.animate(
        [
          { opacity: 0, translate: "0 12px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 420, easing: "ease-out" },
      );
  }
  async function flip() {
    if (busy || active >= 0) return;
    busy = true;
    let changed = false;
    await animateFrame((t) => {
      turn = t;
      if (!changed && t >= 0.5) {
        page = 1 - page;
        populate();
        changed = true;
      }
      tiles.forEach((b, i) => {
        light(i, false);
        b.style.opacity = Math.abs(2 * t - 1) ** 2;
        b.style.translate = "0 " + (t < 0.5 ? -t : 1 - t) * 42 + "px";
      });
      star.style.transform = "translate(-50%,-50%) rotate(" + t * 180 + "deg)";
      layout();
    }, 700);
    busy = false;
  }
  async function openItem(id) {
    if (busy) return;
    if (active >= 0) await collapse();
    busy = true;
    if (page !== Math.floor(id / 4)) {
      page = Math.floor(id / 4);
      populate();
    }
    active = id % 4;
    tiles.forEach((b, i) => {
      light(i, false);
      b.style.opacity = 0;
      b.inert = true;
    });
    $("#areas").style.pointerEvents = "none";
    $("footer").hidden = true;
    star.setAttribute("aria-label", "Return to all sections");
    const [title, , copy, label, url] = pages[id];
    $("h1").textContent = title;
    $("section p").textContent = copy;
    $("section a").textContent = label + " ↗";
    $("section a").href = url;
    illustrate($("section canvas"), id);
    await animateFrame((t) => {
      progress = t;
      layout();
    });
    detail.hidden = false;
    reveal(detail);
    $("#back").focus({ preventScroll: true });
    busy = false;
  }
  async function collapse() {
    if (busy || active < 0) return;
    busy = true;
    detail.hidden = true;
    await animateFrame((t) => {
      progress = 1 - t;
      layout();
    }, 720);
    const prev = active;
    active = -1;
    $("#areas").style.pointerEvents = "";
    $("footer").hidden = false;
    tiles.forEach((b) => {
      b.style.opacity = 1;
      b.inert = false;
      reveal(b);
    });
    star.setAttribute("aria-label", "Show page " + (2 - page));
    tiles[prev].focus({ preventScroll: true });
    busy = false;
  }
  root
    .querySelectorAll("[data-section]")
    .forEach((b, i) => (b.onclick = (event) => previewSection(event, i)));
  $("#back").onclick = collapse;
  star.onclick = () => (active < 0 ? flip() : collapse());
  root.querySelectorAll("footer button").forEach((b) => (b.onclick = flip));
  function keydown(e) {
    if (document.querySelector("dialog[open]") || e.defaultPrevented) return;
    if (e.key === "Escape") {
      if (menu.hidden) collapse();
    } else if (
      menu.hidden &&
      ["ArrowRight", "ArrowLeft"].includes(e.key) &&
      !e.repeat
    )
      flip();
  }
  window.addEventListener("keydown", keydown);
  window.addEventListener("resize", layout);
  populate();
  layout();

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("resize", layout);
    $("#lines").replaceChildren();
    $("#areas").replaceChildren();
  };
}
