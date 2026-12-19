const copy = {
  ask: "Hand off a task. The assistant uses the computer with its own cursor and already knows the surrounding context.",
  tap: "Double-tap a modifier key and a draft appears in your voice, ready to review before anything is sent.",
  ahead:
    "Overnight, useful work is noticed and prepared. You review it in the morning and decide what happens next.",
};

const panel = document.getElementById("panel");
const tabs = [...document.querySelectorAll("[data-mode]")];

function select(mode) {
  for (const tab of tabs) {
    tab.setAttribute("aria-selected", String(tab.dataset.mode === mode));
  }
  panel.textContent = copy[mode];
}

for (const tab of tabs) {
  tab.addEventListener("click", () => select(tab.dataset.mode));
}

select("ask");
