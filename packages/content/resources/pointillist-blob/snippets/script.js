const canvas = document.getElementById("blob");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const LAT = 78;
const LON = 140;
const points = [];

for (let i = 0; i <= LAT; i += 1) {
  const v = i / LAT;
  const phi = v * Math.PI;
  for (let j = 0; j < LON; j += 1) {
    const u = j / LON;
    const theta = u * Math.PI * 2;
    points.push({
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta),
      u,
      v,
    });
  }
}

let width = 0;
let height = 0;
let pointerX = 0;
let pointerY = 0;
let rotX = 0.28;
let rotY = 0.4;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function displace(p, t) {
  const pole = Math.sin(p.v * Math.PI);
  return (
    1 +
    pole *
      (Math.sin(p.u * Math.PI * 4 + t) * 0.03 +
        Math.sin(p.v * Math.PI * 3 - t * 0.8) * 0.022 +
        Math.sin((p.u + p.v) * Math.PI * 5 + t * 0.6) * 0.016)
  );
}

function draw(time) {
  const t = reduceMotion ? 0.7 : time * 0.00045;
  rotX += (pointerY * 0.35 + 0.22 - rotX) * 0.06;
  rotY += (pointerX * 0.5 + t * 0.25 - rotY) * 0.05;

  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const scale = Math.min(width, height) * 0.34;
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);

  ctx.beginPath();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1;
  ctx.ellipse(cx, cy, scale * 1.32, scale * 1.32, 0, 0, Math.PI * 2);
  ctx.stroke();

  const projected = [];
  for (const p of points) {
    const n = displace(p, t);
    const x = p.x * n;
    const y = p.y * n;
    const z = p.z * n;
    const y1 = y * cosX - z * sinX;
    const z1 = y * sinX + z * cosX;
    const x2 = x * cosY + z1 * sinY;
    const z2 = -x * sinY + z1 * cosY;
    if (z2 < -0.15) continue;
    const depth = (z2 + 1.2) / 2.4;
    projected.push({
      x: cx + x2 * scale,
      y: cy + y1 * scale,
      z: z2,
      depth,
      hue: (p.u * 320 + p.v * 50 + 200) % 360,
    });
  }

  projected.sort((a, b) => a.z - b.z);

  for (const p of projected) {
    const size = 0.55 + p.depth * 0.95;
    ctx.fillStyle = `hsla(${p.hue}, 94%, ${52 + p.depth * 16}%, ${0.35 + p.depth * 0.65})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function frame(time) {
  draw(time);
  if (!reduceMotion) requestAnimationFrame(frame);
}

canvas.addEventListener("pointermove", (event) => {
  const rect = canvas.getBoundingClientRect();
  pointerX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
});

canvas.addEventListener("pointerleave", () => {
  pointerX = 0;
  pointerY = 0;
});

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);
