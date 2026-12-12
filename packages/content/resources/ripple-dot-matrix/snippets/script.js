(() => {
  const canvas = document.getElementById("dots");
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GAP = 26;
  const BAND = 70;

  let w = 0;
  let h = 0;
  let ripples = [];

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const spawn = () => {
    ripples.push({ x: Math.random() * w, y: Math.random() * h, r: 0, max: Math.max(w, h) * 0.9 });
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let y = GAP / 2; y < h; y += GAP) {
      for (let x = GAP / 2; x < w; x += GAP) {
        let k = 0;
        for (const rp of ripples) {
          const d = Math.abs(Math.hypot(x - rp.x, y - rp.y) - rp.r);
          if (d < BAND) k = Math.max(k, (1 - d / BAND) * (1 - rp.r / rp.max));
        }
        const hue = 200 + k * 110;
        ctx.fillStyle = `hsla(${hue}, 90%, ${35 + k * 35}%, ${0.25 + k * 0.75})`;
        ctx.beginPath();
        ctx.arc(x, y - k * 6, 1.4 + k * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const loop = () => {
    for (const rp of ripples) rp.r += 2.6;
    ripples = ripples.filter((rp) => rp.r < rp.max);
    if (ripples.length < 4 && Math.random() < 0.02) spawn();
    draw();
    requestAnimationFrame(loop);
  };

  new ResizeObserver(() => {
    resize();
    draw();
  }).observe(canvas);
  resize();
  spawn();
  ripples[0].r = 160;
  if (reduced) draw();
  else loop();
})();
