(() => {
  const canvas = document.getElementById("net");
  const stat = document.getElementById("stat");
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LINK = 150;

  let w = 0;
  let h = 0;
  let nodes = [];
  let pulses = [];

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(110, (w * h) / 9000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.2 + Math.random() * 1.8,
    }));
    pulses = [];
  };

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const launch = () => {
    const from = nodes[Math.floor(Math.random() * nodes.length)];
    const near = nodes.filter((n) => n !== from && dist(n, from) < LINK);
    if (!near.length) return;
    const to = near[Math.floor(Math.random() * near.length)];
    pulses.push({ from, to, t: 0, hue: 190 + Math.random() * 120 });
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = dist(nodes[i], nodes[j]);
        if (d > LINK) continue;
        ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - d / LINK) * 0.28})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }

    for (const n of nodes) {
      ctx.fillStyle = "#cfe9ff";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of pulses) {
      const x = p.from.x + (p.to.x - p.from.x) * p.t;
      const y = p.from.y + (p.to.y - p.from.y) * p.t;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 14);
      glow.addColorStop(0, `hsla(${p.hue}, 95%, 70%, 0.95)`);
      glow.addColorStop(1, `hsla(${p.hue}, 95%, 60%, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    stat.textContent = `${nodes.length} nodes · ${pulses.length} pulses`;
  };

  const update = () => {
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    for (const p of pulses) p.t += 0.018;
    pulses = pulses.filter((p) => p.t < 1 && dist(p.from, p.to) < LINK * 1.1);
    if (Math.random() < 0.18) launch();
  };

  const loop = () => {
    update();
    draw();
    requestAnimationFrame(loop);
  };

  new ResizeObserver(resize).observe(canvas);
  resize();
  if (reduced) draw();
  else loop();
})();
