const canvas = document.getElementById("field");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;
let pointerX = -9999;
let pointerY = -9999;
const pitch = 18;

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
  const t = time * 0.001;

  for (let y = pitch; y < height; y += pitch) {
    for (let x = pitch; x < width; x += pitch) {
      const dx = x - pointerX;
      const dy = y - pointerY;
      const dist = Math.hypot(dx, dy);
      const influence = reduceMotion ? 0 : Math.max(0, 1 - dist / 160);
      const shimmer = reduceMotion ? 0 : (Math.sin(t + x * 0.02 + y * 0.015) + 1) * 0.08;
      const size = 0.7 + influence * 1.8;
      const hue = influence > 0.55 ? 320 : influence > 0.25 ? 210 : 0;
      const light = 70 + influence * 20;
      const alpha = 0.12 + shimmer + influence * 0.8;
      ctx.fillStyle =
        influence > 0.08
          ? `hsla(${hue}, 90%, ${light}%, ${alpha})`
          : `rgba(255,255,255,${0.12 + shimmer})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function frame(time) {
  draw(time);
  if (!reduceMotion) requestAnimationFrame(frame);
}

window.addEventListener("pointermove", (event) => {
  pointerX = event.clientX;
  pointerY = event.clientY;
});

window.addEventListener("pointerleave", () => {
  pointerX = -9999;
  pointerY = -9999;
});

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);
