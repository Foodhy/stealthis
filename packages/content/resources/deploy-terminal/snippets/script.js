(() => {
  const out = document.getElementById("out");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

  const SCRIPTS = [
    [
      { type: "curl -sL stealthis.dev/r/flow-field-aurora | pbcopy" },
      { spin: "Fetching snippet", ms: 900 },
      { log: "+ snippets/html.html", cls: "dim" },
      { log: "+ snippets/style.css", cls: "dim" },
      { log: "+ snippets/script.js", cls: "dim" },
      { bar: "Copying", ms: 1100 },
      { log: "✔ Added 3 files", cls: "ok" },
      { type: "bun run build" },
      { spin: "Bundling 214 modules", ms: 1200 },
      { log: "warn  2 unused exports", cls: "warn" },
      { bar: "Optimizing", ms: 900 },
      { banner: "✓ Deployed to https://your-app.dev in 4.2s" },
      { wait: 2600 },
    ],
    [
      { type: "claude mcp add stealthis --transport http https://mcp.stealthis.dev/mcp" },
      { spin: "Connecting to mcp.stealthis.dev", ms: 1000 },
      { log: "✔ 5 tools available", cls: "ok" },
      { log: "  search · get_resource · get_snippet", cls: "dim" },
      { type: 'claude "find me a magnetic button on stealthis"' },
      { spin: "search(query: magnetic button)", ms: 800 },
      { log: "→ magnetic-buttons        web-animations", cls: "accent" },
      { log: "→ liquid-button           ui-components", cls: "accent" },
      { bar: "Fetching snippet", ms: 900 },
      { banner: "✓ Pasted into src/components/Button.tsx" },
      { wait: 2600 },
    ],
  ];

  const line = (html = "", cls = "") => {
    const el = document.createElement("div");
    el.className = `line ${cls}`;
    el.innerHTML = html;
    out.appendChild(el);
    while (out.scrollHeight > out.clientHeight && out.firstChild) out.firstChild.remove();
    return el;
  };

  const steps = {
    async type(step) {
      const el = line('<span class="prompt">❯</span> ');
      const cursor = document.createElement("span");
      cursor.className = "cursor";
      el.appendChild(cursor);
      for (const ch of step.type) {
        cursor.before(ch);
        await sleep(28 + Math.random() * 50);
      }
      await sleep(300);
      cursor.remove();
    },
    async log(step) {
      line(step.log, step.cls);
      await sleep(160);
    },
    async spin(step) {
      const el = line();
      const end = performance.now() + (reduced ? 0 : step.ms);
      let i = 0;
      while (performance.now() < end) {
        el.innerHTML = `<span class="prompt">${SPIN[i++ % SPIN.length]}</span> ${step.spin}…`;
        await sleep(70);
      }
      el.innerHTML = `<span class="ok">✔</span> ${step.spin}`;
    },
    async bar(step) {
      const el = line();
      const width = 28;
      for (let p = 0; p <= width; p++) {
        const pct = Math.round((p / width) * 100);
        el.innerHTML = `${step.bar.padEnd(12)} <span class="prompt">${"█".repeat(p)}</span><span class="dim">${"░".repeat(width - p)}</span> ${pct}%`;
        await sleep(step.ms / width);
      }
    },
    async banner(step) {
      line(step.banner, "banner");
      await sleep(200);
    },
    async wait(step) {
      await sleep(step.wait);
    },
  };

  const run = async () => {
    for (let s = 0; ; s = (s + 1) % SCRIPTS.length) {
      out.textContent = "";
      for (const step of SCRIPTS[s]) {
        const kind = Object.keys(step).find((k) => k in steps);
        await steps[kind](step);
      }
      if (reduced) return;
    }
  };
  run();
})();
