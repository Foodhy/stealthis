(() => {
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hash-based 2D value noise, smoothed with a quintic fade.
  const hash = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    const u = fade(xf);
    const v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  let w = 0;
  let h = 0;
  let particles = [];
  let t = 0;

  const spawn = () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    life: 60 + Math.random() * 200,
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#060a16";
    ctx.fillRect(0, 0, w, h);
    const count = Math.round(Math.min(2400, (w * h) / 420));
    particles = Array.from({ length: count }, spawn);
  };

  const step = () => {
    ctx.fillStyle = "rgba(6, 10, 22, 0.03)";
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 1.6;
    ctx.globalCompositeOperation = "lighter";
    t += 0.0025;

    for (const p of particles) {
      const angle = noise(p.x * 0.0028, p.y * 0.0028 + t) * Math.PI * 4;
      const nx = p.x + Math.cos(angle) * 2.2;
      const ny = p.y + Math.sin(angle) * 2.2;
      const hue = 195 + (p.x / w) * 120;
      ctx.strokeStyle = `hsla(${hue}, 90%, 58%, 0.22)`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      p.x = nx;
      p.y = ny;
      p.life -= 1;
      if (p.life <= 0 || p.x < 0 || p.x > w || p.y < 0 || p.y > h) Object.assign(p, spawn());
    }
    ctx.globalCompositeOperation = "source-over";
  };

  let raf = 0;
  const loop = () => {
    step();
    raf = requestAnimationFrame(loop);
  };

  new ResizeObserver(resize).observe(canvas);
  resize();

  if (reduced) {
    for (let i = 0; i < 240; i++) step();
    return;
  }
  loop();
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) loop();
  });
})();
