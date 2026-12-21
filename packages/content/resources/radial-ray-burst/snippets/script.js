const canvas = document.getElementById("rays");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function draw(time) {
  ctx.clearRect(0, 0, width, height);
  const cx = width / 2;
  const cy = height / 2;
  const rotation = reduceMotion ? 0.2 : time * 0.00012;
  const rays = 22;
  const reach = Math.hypot(width, height) * 0.55;

  for (let i = 0; i < rays; i += 1) {
    const angle = rotation + (i / rays) * Math.PI * 2;
    const spread = 0.045 + (i % 3) * 0.012;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(
      cx + Math.cos(angle - spread) * reach * 0.45,
      cy + Math.sin(angle - spread) * reach * 0.45,
      cx + Math.cos(angle) * reach,
      cy + Math.sin(angle) * reach
    );
    ctx.quadraticCurveTo(
      cx + Math.cos(angle + spread) * reach * 0.45,
      cy + Math.sin(angle + spread) * reach * 0.45,
      cx,
      cy
    );
    const gradient = ctx.createRadialGradient(cx, cy, 40, cx, cy, reach);
    gradient.addColorStop(0, "rgba(167, 139, 250, 0.0)");
    gradient.addColorStop(0.35, "rgba(139, 92, 246, 0.22)");
    gradient.addColorStop(1, "rgba(76, 29, 149, 0)");
    ctx.fillStyle = gradient;
    ctx.fill();
  }
}

function frame(time) {
  draw(time);
  if (!reduceMotion) requestAnimationFrame(frame);
}

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);
