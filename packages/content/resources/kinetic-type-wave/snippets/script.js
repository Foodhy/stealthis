(() => {
  const grid = document.getElementById("grid");
  const live = document.getElementById("live");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WORDS = ["STEAL", "COPY", "SHIP", "REMIX", "BUILD"];
  const FILLER = "+-*/<>{}[]=#%01";

  let cols = 0;
  let rows = 0;
  let cells = [];
  let wordIndex = 0;

  const build = () => {
    const size = Number.parseFloat(getComputedStyle(grid).fontSize);
    cols = Math.max(9, Math.floor(window.innerWidth / (size * 1.35)) | 1);
    rows = Math.max(7, Math.floor(window.innerHeight / (size * 1.5)) | 1);
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    grid.textContent = "";
    cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const el = document.createElement("span");
        el.className = "cell";
        el.textContent = FILLER[(r * 7 + c * 3) % FILLER.length];
        grid.appendChild(el);
        cells.push({ el, r, c });
      }
    }
    placeWord(WORDS[wordIndex], false);
  };

  const placeWord = (word, scramble) => {
    const row = Math.floor(rows / 2);
    const start = Math.floor((cols - word.length) / 2);
    live.textContent = word;
    for (const cell of cells) {
      const inWord = cell.r === row && cell.c >= start && cell.c < start + word.length;
      cell.el.classList.toggle("is-word", inWord);
      if (!inWord) continue;
      const letter = word[cell.c - start];
      if (!scramble) {
        cell.el.textContent = letter;
        continue;
      }
      let ticks = 6 + (cell.c - start) * 2;
      const id = setInterval(() => {
        ticks -= 1;
        cell.el.textContent =
          ticks > 0 ? FILLER[Math.floor(Math.random() * FILLER.length)] : letter;
        if (ticks <= 0) clearInterval(id);
      }, 45);
    }
  };

  const frame = (now) => {
    const t = now / 1000;
    const cx = cols / 2 + Math.cos(t * 0.6) * cols * 0.3;
    const cy = rows / 2 + Math.sin(t * 0.8) * rows * 0.3;
    for (const cell of cells) {
      const d = Math.hypot(cell.c - cx, (cell.r - cy) * 1.4);
      const k = (Math.sin(d * 0.55 - t * 3) + 1) / 2;
      cell.el.style.setProperty("--k", k.toFixed(3));
    }
    requestAnimationFrame(frame);
  };

  build();
  window.addEventListener("resize", build);
  if (reduced) return;
  requestAnimationFrame(frame);
  setInterval(() => {
    wordIndex = (wordIndex + 1) % WORDS.length;
    placeWord(WORDS[wordIndex], true);
  }, 2600);
})();
