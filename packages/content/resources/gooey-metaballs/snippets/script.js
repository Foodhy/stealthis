(() => {
  const group = document.getElementById("blobs");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  const blobs = Array.from({ length: 9 }, (_, i) => {
    const el = document.createElementNS(NS, "circle");
    el.setAttribute("r", String(48 + (i % 4) * 16));
    group.appendChild(el);
    return {
      el,
      ax: 140 + Math.random() * 180,
      ay: 90 + Math.random() * 130,
      fx: 0.25 + Math.random() * 0.45,
      fy: 0.2 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    };
  });

  const place = (t) => {
    for (const b of blobs) {
      b.el.setAttribute("cx", (400 + Math.sin(t * b.fx + b.phase) * b.ax).toFixed(1));
      b.el.setAttribute("cy", (300 + Math.cos(t * b.fy + b.phase * 1.3) * b.ay).toFixed(1));
    }
  };

  if (reduced) {
    place(0);
    return;
  }
  const loop = (now) => {
    place(now / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
