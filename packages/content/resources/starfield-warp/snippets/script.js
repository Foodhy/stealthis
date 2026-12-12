(() => {
  const canvas = document.getElementById("space");
  const speedLabel = document.getElementById("speed");
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COUNT = 900;
  const DEPTH = 1000;
  const CYCLE = 9;

  let w = 0;
  let h = 0;
  const stars = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, z: 0, px: null, py: null }));

  const reset = (s, z = Math.random() * DEPTH) => {
    s.x = (Math.random() - 0.5) * 2000;
    s.y = (Math.random() - 0.5) * 2000;
    s.z = z;
    s.px = null;
    s.py = null;
  };
  for (const s of stars) reset(s);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // cruise → accelerate → warp → decelerate, on a loop
  const speedAt = (t) => {
    const p = (t % CYCLE) / CYCLE;
    if (p < 0.3) return 2;
    if (p < 0.45) return 2 + ((p - 0.3) / 0.15) ** 2 * 48;
    if (p < 0.75) return 50;
    return 50 - ((p - 0.75) / 0.25) * 48;
  };

  const frame = (t) => {
    const speed = speedAt(t);
    const warp = (speed - 2) / 48;
    ctx.fillStyle = `rgba(3, 5, 12, ${0.55 - warp * 0.35})`;
    ctx.fillRect(0, 0, w, h);
    const fov = Math.min(w, h) * 0.8;

    for (const s of stars) {
      s.z -= speed;
      if (s.z <= 1) {
        reset(s, DEPTH);
        continue;
      }
      const sx = w / 2 + (s.x / s.z) * fov;
      const sy = h / 2 + (s.y / s.z) * fov;
      if (sx < 0 || sx > w || sy < 0 || sy > h) {
        reset(s, DEPTH);
        continue;
      }
      const near = 1 - s.z / DEPTH;
      const hue = 200 + warp * 100 * near;
      ctx.strokeStyle = `hsla(${hue}, 90%, ${70 + near * 25}%, ${0.3 + near * 0.7})`;
      ctx.lineWidth = 0.6 + near * 2;
      ctx.beginPath();
      ctx.moveTo(s.px ?? sx, s.py ?? sy);
      ctx.lineTo(sx + 0.1, sy + 0.1);
      ctx.stroke();
      s.px = sx;
      s.py = sy;
    }
    speedLabel.textContent = `${(speed / 5).toFixed(1)}c`;
  };

  new ResizeObserver(resize).observe(canvas);
  resize();

  if (reduced) {
    frame(0);
    return;
  }
  const loop = (now) => {
    frame(now / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
