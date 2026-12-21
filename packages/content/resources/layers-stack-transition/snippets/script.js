const COLORS = ["#fde68a", "#fca5a5", "#f9a8d4", "#c4b5fd", "#93c5fd"];
const LOAD_MS = 700;
const LAYOUT = "editorial";
const AUTOPLAY_MS = 1400;

const THEME = { ink: "#3f1d38", accent: "#db2777", font: "'Fraunces', Georgia, serif" };

const PAGES = {
  home: {
    bg: "#fffbeb",
    kicker: "Issue Nº 12",
    title: "Soft layers of color",
    text: "A quarterly magazine on design, food and slow living.",
  },
  skills: {
    bg: "#fdf2f8",
    kicker: "Essays",
    title: "On making things",
    text: "Long reads from studios that take their time.",
  },
  plans: {
    bg: "#faf5ff",
    kicker: "Subscribe",
    title: "Print & digital",
    text: "Four issues a year, delivered to your door.",
  },
  community: {
    bg: "#f0f9ff",
    kicker: "Readers",
    title: "Letters from you",
    text: "Notes, photos and stories from our community.",
  },
};

const wipe = document.querySelector(".wipe");
const panelsEl = wipe.querySelector(".wipe__panels");
const page = document.getElementById("page");
let busy = false;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

function buildPanels() {
  const variant = wipe.dataset.variant;
  const tiled = variant === "grid" || variant === "pixels";
  const count = tiled ? 48 : variant === "curtain" ? 2 : variant === "shutters" ? 8 : COLORS.length;
  panelsEl.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "wipe__panel";
    const order =
      variant === "grid"
        ? (i % 8) + Math.floor(i / 8)
        : variant === "pixels"
          ? Math.floor(Math.random() * 16)
          : i;
    p.style.setProperty("--i", order);
    p.style.setProperty("--n", count);
    p.style.setProperty("--c", COLORS[i % COLORS.length]);
    panelsEl.append(p);
  }
}

function totalDuration() {
  const panels = [...panelsEl.children];
  return Math.max(
    ...panels.map((p) => {
      const s = getComputedStyle(p);
      return (
        (Number.parseFloat(s.transitionDuration) + Number.parseFloat(s.transitionDelay)) * 1000
      );
    })
  );
}

const LAYOUTS = {
  hero: (d) => `<span class="kicker">${d.kicker}</span><h1>${d.title}</h1><p>${d.text}</p>
    <div class="row"><button class="btn">Get started</button><button class="btn btn--ghost">Learn more</button></div>`,
  split: (
    d
  ) => `<div class="split"><div><span class="kicker">${d.kicker}</span><h1>${d.title}</h1><p>${d.text}</p>
    <button class="btn">Book a call</button></div><div class="split__art"><i></i><i></i><i></i></div></div>`,
  cards: (d) => `<span class="kicker">${d.kicker}</span><h1>${d.title}</h1><p>${d.text}</p>
    <div class="cards">${[1, 2, 3].map((n) => `<article class="card"><div class="card__img"></div><strong>Pack 0${n}</strong><small>${d.title}</small></article>`).join("")}</div>`,
  stats: (d) => `<span class="kicker">&gt; ${d.kicker}</span><h1>${d.title}</h1><p>${d.text}</p>
    <div class="stats">${["latency 12ms", "regions 31", "events 4.2M"].map((s) => `<div class="stat">${s.replace(" ", "<b>")}</b></div>`).join("")}</div>`,
  editorial: (
    d
  ) => `<div class="editorial"><span class="kicker">${d.kicker}</span><h1><em>${d.title}</em></h1>
    <div class="editorial__cols"><p>${d.text}</p><p>Photographs, recipes and interviews, printed on paper that feels good in your hands.</p></div></div>`,
  poster: (d) =>
    `<div class="poster"><span class="kicker">${d.kicker}</span><h1>${d.title}</h1><hr /><p>${d.text}</p></div>`,
  centered: (d) =>
    `<div class="gem"></div><span class="kicker">${d.kicker}</span><h1>${d.title}</h1><p>${d.text}</p>`,
  arcade: (
    d
  ) => `<span class="kicker">${d.kicker}</span><h1>${d.title}</h1><p class="blink">${d.text}</p>
    <div class="hearts">♥ ♥ ♥</div>`,
  list: (d) => `<div class="list"><span class="kicker">${d.kicker}</span><h1>${d.title}</h1>
    <ol>${d.text
      .split(" · ")
      .map((x) => `<li><span>${x}</span><span>→</span></li>`)
      .join("")}</ol></div>`,
};

document.body.dataset.layout = LAYOUT;
document.body.style.setProperty("--ink", THEME.ink);
document.body.style.setProperty("--accent", THEME.accent);
document.body.style.setProperty("--font", THEME.font);

function render(name) {
  const data = PAGES[name] ?? PAGES.home;
  page.style.background = data.bg;
  document.body.style.background = data.bg;
  document.body.style.setProperty("--page-bg", data.bg);
  page.innerHTML = LAYOUTS[LAYOUT](data);
  for (const a of document.querySelectorAll(".nav a")) {
    a.classList.toggle("is-active", a.dataset.page === name);
  }
}

async function navigate(name, origin) {
  if (busy) return;
  busy = true;
  if (wipe.dataset.variant === "pixels") buildPanels();
  if (origin) {
    wipe.style.setProperty("--x", `${origin.x}px`);
    wipe.style.setProperty("--y", `${origin.y}px`);
  }

  wipe.classList.add("is-active", "is-covering");
  await wait(totalDuration());

  wipe.classList.add("is-loading");
  render(name);
  try {
    history.replaceState(null, "", `#${name}`);
  } catch {
    // sandboxed iframes (srcdoc) disallow URL updates
  }
  await wait(LOAD_MS);
  wipe.classList.remove("is-loading");

  wipe.classList.add("is-revealing");
  await wait(totalDuration());

  wipe.classList.add("no-anim");
  wipe.classList.remove("is-covering", "is-revealing", "is-active");
  await nextFrame();
  wipe.classList.remove("no-anim");
  busy = false;
}

let autoplay = true;

document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-page]");
  if (!link) return;
  e.preventDefault();
  autoplay = false;
  const r = link.getBoundingClientRect();
  navigate(link.dataset.page, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
});

buildPanels();
render(location.hash.slice(1) || "home");

(async function loop() {
  const names = Object.keys(PAGES);
  let i = 0;
  while (autoplay) {
    await wait(AUTOPLAY_MS);
    if (!autoplay) break;
    i = (i + 1) % names.length;
    const link = document.querySelector(`.nav [data-page="${names[i]}"]`);
    const r = link.getBoundingClientRect();
    await navigate(names[i], { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }
})();
