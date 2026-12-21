import { useCallback, useMemo, useRef, useState } from "react";
// Requires the .wipe / .wipe__panel / .wipe__loader styles from style.css

type Phase = "idle" | "covering" | "loading" | "revealing";
const VARIANTS = [
  "stripes",
  "blinds",
  "circle",
  "grid",
  "layers",
  "curtain",
  "diamond",
  "pixels",
  "shutters",
] as const;
type Variant = (typeof VARIANTS)[number];

function panelLayout(variant: Variant) {
  const tiled = variant === "grid" || variant === "pixels";
  const count = tiled ? 48 : variant === "curtain" ? 2 : variant === "shutters" ? 8 : COLORS.length;
  return Array.from({ length: count }, (_, i) =>
    variant === "grid"
      ? (i % 8) + Math.floor(i / 8)
      : variant === "pixels"
        ? Math.floor(Math.random() * 16)
        : i
  );
}

const COLORS = ["#f97316", "#ef4444", "#fb923c", "#f59e0b", "#ea580c"];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function usePageWipe({ coverMs = 900, loadMs = 700 } = {}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const busy = useRef(false);

  const run = useCallback(
    async (swap: () => void) => {
      if (busy.current) return;
      busy.current = true;
      setPhase("covering");
      await wait(coverMs);
      setPhase("loading");
      swap();
      await wait(loadMs);
      setPhase("revealing");
      await wait(coverMs);
      setPhase("idle");
      busy.current = false;
    },
    [coverMs, loadMs]
  );

  return { phase, run };
}

export function WipeOverlay({ phase, variant = "stripes" }: { phase: Phase; variant?: Variant }) {
  const order = useMemo(() => panelLayout(variant), [variant]);
  const cls = [
    "wipe",
    phase !== "idle" && "is-active",
    phase !== "idle" && "is-covering",
    phase === "loading" && "is-loading",
    phase === "revealing" && "is-revealing",
    phase === "idle" && "no-anim",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cls} data-variant={variant} aria-hidden>
      <div className="wipe__panels">
        {order.map((o, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: static, never reordered
            key={i}
            className="wipe__panel"
            style={
              {
                "--i": o,
                "--n": order.length,
                "--c": COLORS[i % COLORS.length],
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="wipe__loader">
        <div className="mascot">
          <span className="mascot__eye" />
          <span className="mascot__eye" />
        </div>
        <div className="mascot__shadow" />
        <p className="wipe__label">
          Loading<span>.</span>
          <span>.</span>
          <span>.</span>
        </p>
      </div>
    </div>
  );
}

export default function Demo() {
  const [route, setRoute] = useState("home");
  const variant: Variant = "shutters";
  const { phase, run } = usePageWipe();

  return (
    <>
      <header className="site-header">
        <nav className="nav">
          {["home", "skills", "plans", "community"].map((r) => (
            <a
              key={r}
              href={`#${r}`}
              className={route === r ? "is-active" : ""}
              onClick={(e) => {
                e.preventDefault();
                run(() => setRoute(r));
              }}
            >
              {r}
            </a>
          ))}
        </nav>
      </header>
      <main className="page">
        <h1>{route}</h1>
      </main>
      <WipeOverlay phase={phase} variant={variant} />
    </>
  );
}
