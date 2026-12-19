const clock = document.getElementById("clock");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const frames = ["02:58 AM", "02:59 AM", "03:00 AM"];

if (reduceMotion) {
  clock.textContent = "03:00 AM";
} else {
  let index = 0;
  clock.textContent = frames[0];
  const timer = window.setInterval(() => {
    index += 1;
    clock.textContent = frames[Math.min(index, frames.length - 1)];
    if (index >= frames.length - 1) window.clearInterval(timer);
  }, 1400);
}
