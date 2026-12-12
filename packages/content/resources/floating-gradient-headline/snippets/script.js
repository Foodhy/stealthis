(() => {
  const headline = document.getElementById("headline");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WORDS = ["Unforgettable", "Alive", "Yours", "Stealable"];
  let index = 0;

  const render = (word) => {
    headline.textContent = "";
    return [...word].map((ch, i) => {
      const span = document.createElement("span");
      span.className = "char";
      span.style.setProperty("--i", String(i));
      span.textContent = ch;
      headline.appendChild(span);
      return span;
    });
  };

  let chars = render(WORDS[0]);
  if (reduced) return;

  const swap = async () => {
    await Promise.all(
      chars.map(
        (c, i) =>
          c.animate(
            [
              { opacity: 1, translate: "0 0" },
              { opacity: 0, translate: "0 -0.6em", rotate: "-8deg" },
            ],
            {
              duration: 380,
              delay: i * 30,
              easing: "cubic-bezier(0.6, 0, 0.8, 0.4)",
              fill: "forwards",
            }
          ).finished
      )
    );
    index = (index + 1) % WORDS.length;
    chars = render(WORDS[index]);
    chars.forEach((c, i) => {
      c.animate(
        [
          { opacity: 0, translate: "0 0.7em", rotate: "8deg" },
          { opacity: 1, translate: "0 0", rotate: "0deg" },
        ],
        {
          duration: 600,
          delay: i * 40,
          easing: "cubic-bezier(0.2, 0.9, 0.3, 1.2)",
          fill: "backwards",
        }
      );
    });
  };

  setInterval(swap, 3600);
})();
