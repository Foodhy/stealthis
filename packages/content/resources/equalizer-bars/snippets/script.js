(() => {
  const eq = document.getElementById("eq");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COUNT = 32;
  const BPM = 120;

  const bars = Array.from({ length: COUNT }, (_, i) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    const fill = document.createElement("div");
    fill.className = "bar__fill";
    const peak = document.createElement("div");
    peak.className = "bar__peak";
    bar.append(fill, peak);
    eq.appendChild(bar);
    return { fill, peak, level: 0.1, peakLevel: 0.1, hold: 0, seed: i * 1.7 };
  });

  const target = (bar, i, t) => {
    const pos = i / COUNT;
    const beat = (t * BPM) / 60;
    const kick = Math.exp(-(beat % 1) * 6) * (1 - pos) * 0.7;
    const wave =
      0.35 +
      Math.sin(t * 3.1 + bar.seed) * 0.18 +
      Math.sin(t * 7.3 + bar.seed * 2.1) * 0.12 +
      Math.sin(t * 1.3 + pos * 6) * 0.15;
    return Math.min(1, Math.max(0.05, wave * (0.6 + pos * 0.3) + kick));
  };

  const render = (t) => {
    bars.forEach((bar, i) => {
      const goal = target(bar, i, t);
      bar.level += (goal - bar.level) * (goal > bar.level ? 0.5 : 0.12);
      if (bar.level >= bar.peakLevel) {
        bar.peakLevel = bar.level;
        bar.hold = 20;
      } else if (bar.hold > 0) bar.hold -= 1;
      else bar.peakLevel = Math.max(bar.level, bar.peakLevel - 0.012);
      bar.fill.style.transform = `scaleY(${bar.level.toFixed(3)})`;
      bar.peak.style.transform = `translateY(${(-bar.peakLevel * eq.clientHeight).toFixed(1)}px)`;
    });
  };

  if (reduced) {
    for (let i = 0; i < 40; i++) render(1.2);
    return;
  }
  const loop = (now) => {
    render(now / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
