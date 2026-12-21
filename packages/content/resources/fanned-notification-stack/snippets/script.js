const cards = [...document.querySelectorAll(".card")];
let active = 0;

function render() {
  cards.forEach((card, index) => {
    const offset = (index - active + cards.length) % cards.length;
    card.hidden = offset > 2;
    card.dataset.offset = String(offset);
  });
}

document.getElementById("next").addEventListener("click", () => {
  active = (active + 1) % cards.length;
  render();
});

document.getElementById("prev").addEventListener("click", () => {
  active = (active - 1 + cards.length) % cards.length;
  render();
});

render();
