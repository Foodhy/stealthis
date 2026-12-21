const canvas = document.getElementById("vortex");
const ctx = canvas.getContext("2d");
const scene = document.getElementById("scene");
const captions = document.querySelector(".captions");
const chipRoot = document.getElementById("chips");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const sources = [
  { label: "Notes", color: "#f5c542" },
  { label: "Messages", color: "#34d399" },
  { label: "Emails", color: "#60a5fa" },
  { label: "Calendar", color: "#f87171" },
  { label: "Files", color: "#fbbf24" },
  { label: "Screenshots", color: "#a78bfa" },
];

for (const [index, source] of sources.entries()) {
  const item = document.createElement("li");
  item.className = "chip";
  item.dataset.index = String(index);
  item.innerHTML = `<i style="background:${source.color}"></i>${source.label}`;
  chipRoot.append(item);
}

const chips = [...chipRoot.querySelectorAll(".chip")];

let width = 0;
let height = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function progress() {
  if (reduceMotion) return 1;
  const rect = scene.getBoundingClientRect();
  const total = scene.offsetHeight - window.innerHeight;
  return Math.min(1, Math.max(0, -rect.top / total));
}

function drawFunnel(p) {
  const cx = width / 2;
  const cy = height * (0.58 - p * 0.08);
  const dive = Math.min(1, p / 0.72);
  const zoom = 1 + dive * 2.4;
  const fade = p < 0.72 ? 1 : 1 - (p - 0.72) / 0.18;

  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);

  const rings = 18;
  for (let i = 0; i < rings; i += 1) {
    const t = i / (rings - 1);
    const rx = 70 + t * Math.min(width, 920) * 0.48;
    const ry = 18 + t * 78;
    const y = 90 - t * 210;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,255,255,${0.08 + t * 0.22})`;
    ctx.lineWidth = 1;
    ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const spokes = 28;
  for (let i = 0; i < spokes; i += 1) {
    const a = (i / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.moveTo(Math.cos(a) * 46, 78);
    ctx.quadraticCurveTo(Math.cos(a) * 180, -20, Math.cos(a) * Math.min(width, 920) * 0.5, -120);
    ctx.stroke();
  }

  const bloom = ctx.createRadialGradient(0, 70, 4, 0, 70, 90);
  bloom.addColorStop(0, "rgba(255,255,255,0.55)");
  bloom.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(0, 70, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSphere(p) {
  const appear = Math.max(0, (p - 0.7) / 0.3);
  if (appear <= 0) return;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * (0.08 + appear * 0.2);
  const count = 900;
  const golden = Math.PI * (3 - Math.sqrt(5));

  ctx.save();
  ctx.globalAlpha = appear;
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i + appear * 1.4;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    const depth = (z + 1) / 2;
    const hue = ((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 300 + 190;
    ctx.fillStyle = `hsla(${hue}, 90%, ${50 + depth * 16}%, ${0.25 + depth * 0.7})`;
    ctx.beginPath();
    ctx.arc(cx + x * radius, cy + y * radius, 0.8 + depth * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function placeChips(p) {
  const dive = Math.min(1, p / 0.7);
  const hide = p > 0.68;
  for (const [index, chip] of chips.entries()) {
    const orbit = (index / chips.length) * Math.PI * 2 + p * 2.2;
    const radiusX = width * (0.34 - dive * 0.28);
    const radiusY = height * (0.22 - dive * 0.16);
    const x = width / 2 + Math.cos(orbit) * radiusX;
    const y = height * 0.58 + Math.sin(orbit) * radiusY + dive * 40;
    chip.style.left = `${x}px`;
    chip.style.top = `${y}px`;
    chip.style.opacity = hide ? "0" : String(1 - dive * 0.15);
    chip.style.transform = `translate(-50%, -50%) scale(${1 - dive * 0.35})`;
  }
}

function frame() {
  const p = progress();
  ctx.clearRect(0, 0, width, height);
  drawFunnel(p);
  drawSphere(p);
  placeChips(p);
  captions.style.opacity = String(Math.max(0, (p - 0.82) / 0.18));
  if (!reduceMotion) requestAnimationFrame(frame);
}

window.addEventListener("resize", () => {
  resize();
  if (reduceMotion) frame();
});
resize();
requestAnimationFrame(frame);
