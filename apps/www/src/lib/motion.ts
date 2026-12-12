import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

/**
 * Smooth scroll + shared scroll-driven behaviour for marketing pages.
 * Elements opt in through data attributes:
 *   [data-reveal]   fade-up once when entering the viewport
 *   [data-stagger]  fade-up its children in sequence
 *   [data-tilt]     3D tilt toward the pointer (value = max degrees)
 *   [data-magnetic] pulled toward the pointer, springs back on leave
 */
export function initMotion(root: ParentNode = document) {
  if (prefersReducedMotion()) return;

  if (!lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const progress = document.querySelector("[data-scroll-progress]");
  if (progress) {
    gsap.to(progress, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: true },
    });
  }

  for (const el of root.querySelectorAll<HTMLElement>("[data-reveal]")) {
    gsap.from(el, {
      y: 32,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
  }

  for (const el of root.querySelectorAll<HTMLElement>("[data-stagger]")) {
    gsap.from(el.children, {
      y: 16,
      opacity: 0,
      duration: 0.5,
      stagger: 0.03,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
  }

  if (!window.matchMedia("(hover: hover)").matches) return;

  for (const el of root.querySelectorAll<HTMLElement>("[data-tilt]")) {
    const max = Number(el.dataset.tilt) || 6;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, {
        rotateY: px * max,
        rotateX: -py * max,
        transformPerspective: 900,
        duration: 0.4,
        ease: "power2.out",
      });
    });
    el.addEventListener("pointerleave", () =>
      gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" })
    );
  }

  for (const el of root.querySelectorAll<HTMLElement>("[data-magnetic]")) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, {
        x: (e.clientX - r.left - r.width / 2) * 0.3,
        y: (e.clientY - r.top - r.height / 2) * 0.4,
        duration: 0.3,
        ease: "power2.out",
      });
    });
    el.addEventListener("pointerleave", () =>
      gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" })
    );
  }
}

const SCRAMBLE_CHARS = "!<>-_\\/[]{}=+*^?#";

/** Cycles through phrases with a character-scramble transition. */
export function scramblePhrases(el: HTMLElement, phrases: string[], hold = 2400) {
  if (!phrases.length) return;
  if (prefersReducedMotion()) {
    el.textContent = phrases[0];
    return;
  }

  let index = 0;
  const run = () => {
    const to = phrases[index];
    const from = el.textContent ?? "";
    const queue = Array.from({ length: Math.max(from.length, to.length) }, (_, i) => {
      const start = Math.floor(Math.random() * 10);
      return {
        from: from[i] ?? "",
        to: to[i] ?? "",
        start,
        end: start + 6 + Math.floor(Math.random() * 12),
      };
    });
    let frame = 0;
    const tick = () => {
      let out = "";
      let done = 0;
      for (const item of queue) {
        if (frame >= item.end) {
          out += item.to;
          done += 1;
        } else if (frame >= item.start) {
          out += `<span class="scramble-char">${SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]}</span>`;
        } else {
          out += item.from;
        }
      }
      el.innerHTML = out;
      frame += 1;
      if (done < queue.length) {
        requestAnimationFrame(tick);
      } else {
        index = (index + 1) % phrases.length;
        setTimeout(run, hold);
      }
    };
    tick();
  };
  run();
}
