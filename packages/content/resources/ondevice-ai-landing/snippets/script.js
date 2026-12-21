const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

for (const link of document.querySelectorAll(".roll")) {
  const text = link.textContent ?? "";
  link.setAttribute("aria-label", text);
  link.textContent = "";
  for (const [index, char] of [...text].entries()) {
    const wrap = document.createElement("span");
    wrap.className = "char";
    wrap.style.setProperty("--i", String(index));
    wrap.setAttribute("aria-hidden", "true");
    const safe = char === " " ? "\u00a0" : char;
    wrap.innerHTML = `<span>${safe}</span><span>${safe}</span>`;
    link.append(wrap);
  }
}

const fittedCanvases = new WeakMap();

function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth || canvas.parentElement.clientWidth;
  const height = canvas.clientHeight || canvas.parentElement.clientHeight;
  const pixelWidth = Math.floor(width * dpr);
  const pixelHeight = Math.floor(height * dpr);
  const ctx = canvas.getContext("2d");
  const previous = fittedCanvases.get(canvas);
  if (
    !previous ||
    previous.pixelWidth !== pixelWidth ||
    previous.pixelHeight !== pixelHeight ||
    previous.dpr !== dpr
  ) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    fittedCanvases.set(canvas, { pixelWidth, pixelHeight, dpr });
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

const blobCanvas = document.getElementById("hero-blob");
const blobPoints = [];
for (let i = 0; i <= 70; i += 1) {
  const v = i / 70;
  const phi = v * Math.PI;
  for (let j = 0; j < 120; j += 1) {
    const u = j / 120;
    const theta = u * Math.PI * 2;
    blobPoints.push({
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta),
      u,
      v,
    });
  }
}

function drawBlob(time) {
  const { ctx, width, height } = fitCanvas(blobCanvas);
  const t = reduceMotion ? 0.6 : time * 0.00035;
  const cx = width / 2;
  const cy = height * 0.62;
  const scale = Math.min(width, height) * 0.28;
  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.ellipse(cx, cy, scale * 1.35, scale * 1.35, 0, 0, Math.PI * 2);
  ctx.stroke();
  const projected = blobPoints
    .map((p) => {
      const pole = Math.sin(p.v * Math.PI);
      const n =
        1 +
        pole *
          (Math.sin(p.u * Math.PI * 4 + t) * 0.04 + Math.sin(p.v * Math.PI * 3 - t * 0.8) * 0.03);
      const x = p.x * n;
      const y = p.y * n;
      const z = p.z * n;
      const rot = t * 0.4;
      const x2 = x * Math.cos(rot) + z * Math.sin(rot);
      const z2 = -x * Math.sin(rot) + z * Math.cos(rot);
      const depth = (z2 + 1.3) / 2.5;
      const hue = (p.u * 300 + 190) % 360;
      return { x: cx + x2 * scale, y: cy + y * scale, z: z2, depth, hue };
    })
    .filter((p) => p.z > -0.12)
    .sort((a, b) => a.z - b.z);
  for (const p of projected) {
    ctx.fillStyle = `hsla(${p.hue}, 92%, ${50 + p.depth * 16}%, ${0.35 + p.depth * 0.65})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 0.55 + p.depth * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
}

const sources = ["Notes", "Messages", "Emails", "Calendar", "Files", "Shots"];
const chipRoot = document.getElementById("chips");
for (const label of sources) {
  const item = document.createElement("li");
  item.className = "chip";
  item.textContent = label;
  chipRoot.append(item);
}
const chips = [...chipRoot.children];
const well = document.getElementById("well");
const vortex = document.getElementById("vortex");
const captions = document.querySelector(".well__captions");

function wellProgress() {
  if (reduceMotion) return 1;
  const rect = well.getBoundingClientRect();
  const total = well.offsetHeight - window.innerHeight;
  return Math.min(1, Math.max(0, -rect.top / total));
}

function drawWell() {
  const { ctx, width, height } = fitCanvas(vortex);
  const p = wellProgress();
  ctx.clearRect(0, 0, width, height);
  const dive = Math.min(1, p / 0.72);
  const fade = p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.18);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(width / 2, height * 0.58);
  ctx.scale(1 + dive * 2.2, 1 + dive * 2.2);
  for (let i = 0; i < 16; i += 1) {
    const t = i / 15;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,255,255,${0.08 + t * 0.2})`;
    ctx.ellipse(0, 80 - t * 190, 60 + t * width * 0.38, 16 + t * 70, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.moveTo(Math.cos(a) * 42, 72);
    ctx.quadraticCurveTo(Math.cos(a) * 160, -10, Math.cos(a) * width * 0.4, -110);
    ctx.stroke();
  }
  ctx.restore();

  const appear = Math.max(0, (p - 0.7) / 0.3);
  if (appear > 0) {
    const radius = Math.min(width, height) * (0.12 + appear * 0.22);
    ctx.globalAlpha = appear;
    for (const p of blobPoints) {
      if (p.z < -0.05) continue;
      const depth = (p.z + 1) / 2;
      const hue = (p.u * 320 + 200) % 360;
      ctx.fillStyle = `hsla(${hue}, 92%, ${52 + depth * 16}%, ${0.45 + depth * 0.55})`;
      ctx.beginPath();
      ctx.arc(
        width / 2 + p.x * radius,
        height / 2 + p.y * radius,
        1.35 + depth * 0.4,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  for (const [index, chip] of chips.entries()) {
    const orbit = (index / chips.length) * Math.PI * 2 + p * 2;
    const x = width / 2 + Math.cos(orbit) * width * (0.32 - dive * 0.26);
    const y = height * 0.58 + Math.sin(orbit) * height * (0.2 - dive * 0.14);
    chip.style.left = `${x}px`;
    chip.style.top = `${y}px`;
    chip.style.opacity = p > 0.68 ? "0" : "1";
  }
  captions.style.opacity = String(Math.max(0, (p - 0.82) / 0.18));
}

const rays = document.getElementById("rays");
function drawRays(time) {
  const { ctx, width, height } = fitCanvas(rays);
  ctx.clearRect(0, 0, width, height);
  const rotation = reduceMotion ? 0.2 : time * 0.00012;
  for (let i = 0; i < 20; i += 1) {
    const angle = rotation + (i / 20) * Math.PI * 2;
    const reach = Math.hypot(width, height) * 0.55;
    ctx.beginPath();
    ctx.moveTo(width / 2, height / 2);
    ctx.lineTo(
      width / 2 + Math.cos(angle - 0.05) * reach,
      height / 2 + Math.sin(angle - 0.05) * reach
    );
    ctx.lineTo(
      width / 2 + Math.cos(angle + 0.05) * reach,
      height / 2 + Math.sin(angle + 0.05) * reach
    );
    ctx.closePath();
    ctx.fillStyle = "rgba(139, 92, 246, 0.12)";
    ctx.fill();
  }
}

const dots = document.getElementById("dots");
let pointerX = -999;
let pointerY = -999;
function drawDots() {
  const { ctx, width, height } = fitCanvas(dots);
  ctx.clearRect(0, 0, width, height);
  for (let y = 16; y < height; y += 16) {
    for (let x = 16; x < width; x += 16) {
      const dist = Math.hypot(x - pointerX, y - pointerY);
      const influence = reduceMotion ? 0 : Math.max(0, 1 - dist / 140);
      ctx.fillStyle =
        influence > 0.2 ? `rgba(244, 114, 182, ${0.2 + influence})` : "rgba(255,255,255,0.14)";
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + influence * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const notes = {
  "README.md":
    "A readable map of interests, tools, and working style. You can open, correct, or delete a file.",
  "Mac setup.md":
    "Search, dictation, and window shortcuts stay close. A smaller model can be the better one if it answers sooner.",
  "Interface taste.md":
    "One obvious action and visible state matter more than a futuristic costume.",
};
const tree = document.getElementById("tree");
Object.keys(notes).forEach((file, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = file;
  button.dataset.file = file;
  if (index === 0) button.setAttribute("aria-current", "true");
  tree.append(button);
});

function showNote(file) {
  document.getElementById("file-label").textContent = file;
  document.getElementById("note-title").textContent = file.replace(".md", "");
  document.getElementById("note-body").textContent = notes[file];
  for (const button of tree.querySelectorAll("button")) {
    button.setAttribute("aria-current", button.dataset.file === file ? "true" : "false");
  }
}
tree.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) showNote(button.dataset.file);
});
showNote("README.md");

const modeCopy = {
  ask: "Hand off a task. Lumen uses the computer with its own cursor.",
  tap: "Two taps draft a reply in your voice, ready to review.",
  ahead: "Overnight, useful work is prepared. You decide in the morning.",
};
for (const button of document.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => {
    for (const item of document.querySelectorAll("[data-mode]")) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    document.getElementById("mode-copy").textContent = modeCopy[button.dataset.mode];
  });
}
document.getElementById("mode-copy").textContent = modeCopy.ask;

document.getElementById("launch").addEventListener("click", () => {
  document.getElementById("launch").querySelector("span").textContent =
    "Film placeholder — local demo";
});

const clock = document.getElementById("clock");
if (reduceMotion) clock.textContent = "03:00 AM";
else {
  const frames = ["02:58 AM", "02:59 AM", "03:00 AM"];
  let i = 0;
  const timer = setInterval(() => {
    i += 1;
    clock.textContent = frames[Math.min(i, frames.length - 1)];
    if (i >= frames.length - 1) clearInterval(timer);
  }, 1400);
}

const stat = document.getElementById("stat");
const target = 15000;
if (reduceMotion) stat.textContent = target.toLocaleString();
else {
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / 1400);
    stat.textContent = Math.round(target * t).toLocaleString();
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

window.addEventListener("pointermove", (event) => {
  const rect = dots.getBoundingClientRect();
  pointerX = event.clientX - rect.left;
  pointerY = event.clientY - rect.top;
  if (reduceMotion) drawDots();
});

function frame(time) {
  drawBlob(time);
  drawWell();
  drawRays(time);
  drawDots();
  if (!reduceMotion) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
