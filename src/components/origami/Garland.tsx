/*
 * A paper garland: one origami figure per skill, each hanging on its own thread with a
 * name tag. When it scrolls into view the thread strings itself across, then every
 * figure drops on its line and folds itself together. After that they sway: a slow
 * breeze, a gust behind the cursor, a jostle when the page scrolls. Hover (or tap) turns
 * a figure over on its thread to show the white back of the paper.
 *
 * The swing is a damped pendulum per figure, run in one rAF loop that writes transforms
 * straight to the DOM. It runs only while the garland is on screen, and never under
 * reduced motion. The names are real list items, so readers and crawlers get the list.
 */
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { PAPER, type Hue } from "../../lib/palette";
import { Origami, type FigureName } from "./Figure";

export type GarlandItem = {
  name: string;
  figure: FigureName;
  hues: Hue[];
  /** keeps turning in the breeze (a pinwheel) */
  spins?: boolean;
};

/** px the thread dips at each figure */
const SAG = 16;
/** thread lengths, alternating, so neighbouring name tags sit at different heights */
const THREAD = { short: 12, long: 50 };

const dropSpring = (i: number) => ({
  type: "spring" as const,
  stiffness: 150,
  damping: 10,
  mass: 0.9,
  delay: 0.45 + i * 0.07,
  opacity: { duration: 0.25, delay: 0.45 + i * 0.07 },
});

export function Garland({
  items,
  label,
  className = "",
}: {
  items: GarlandItem[];
  label: string;
  className?: string;
}) {
  const root = useRef<HTMLUListElement>(null);
  const swings = useRef<(HTMLDivElement | null)[]>([]);
  const turns = useRef<(HTMLDivElement | null)[]>([]);
  const spinners = useRef<(HTMLDivElement | null)[]>([]);
  const kick = useRef<(i: number, v: number) => void>(() => {});
  const reduce = useReducedMotion();
  const shown = useInView(root, { once: true, amount: 0.3 });
  const near = useInView(root, { margin: "120px 0px" });

  /* ------------------------------------------------------------ the swing */
  useEffect(() => {
    const ul = root.current;
    if (reduce || !shown || !near || !ul) return;
    const n = items.length;
    const theta = new Float32Array(n);
    const omega = new Float32Array(n);
    const spin = new Float32Array(n);
    // a long thread swings slower than a short one
    const K = items.map((_, i) => (i % 2 ? 18 : 30));
    const phase = items.map((_, i) => i * 1.9);
    const jostle = items.map((_, i) => Math.sin(i * 2.1 + 0.5));

    let px = -1e4;
    let py = -1e4;
    let lastX = NaN;
    let dx = 0;
    let scrollY = window.scrollY;
    let last = performance.now();
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!Number.isNaN(lastX)) dx += e.clientX - lastX;
      lastX = e.clientX;
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    kick.current = (i, v) => {
      omega[i] += v;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const vx = dt > 0 ? Math.max(-2500, Math.min(2500, dx / dt)) : 0; // cursor speed, px/s (a flick is capped)
      dx = 0;
      const sy = window.scrollY;
      const vy = dt > 0 ? (sy - scrollY) / dt : 0;
      scrollY = sy;

      const cells = ul.children;
      for (let i = 0; i < n; i++) {
        const cell = cells[i] as HTMLElement | undefined;
        let wind = 0;
        if (cell && vx) {
          const r = cell.getBoundingClientRect();
          const d = Math.hypot(
            px - (r.left + r.width / 2),
            py - (r.top + r.height * 0.55),
          );
          const f = Math.max(0, 1 - d / 170);
          wind = vx * 0.7 * f * f;
        }
        const breeze =
          1.5 * Math.sin(t * 0.7 + phase[i]) +
          0.6 * Math.sin(t * 1.9 + phase[i] * 1.3);
        const accel =
          -K[i] * (theta[i] - breeze) -
          1.4 * omega[i] +
          wind +
          vy * 0.08 * jostle[i];
        omega[i] += accel * dt;
        theta[i] = Math.max(-30, Math.min(30, theta[i] + omega[i] * dt));
        const sw = swings.current[i];
        if (sw) sw.style.transform = `rotate(${theta[i].toFixed(2)}deg)`;
        const sp = spinners.current[i];
        if (sp) {
          spin[i] =
            (spin[i] +
              (40 + Math.abs(omega[i]) * 5 + Math.abs(vy) * 0.15) * dt) %
            360;
          sp.style.transform = `rotate(${spin[i].toFixed(1)}deg)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      kick.current = () => {};
    };
  }, [reduce, shown, near, items]);

  /** One more full turn on the thread (never snaps back), and a nudge. */
  const turnOver = (i: number) => {
    const el = turns.current[i];
    if (reduce || !shown || !el) return;
    const k = Number(el.dataset.turn ?? 0) + 1;
    el.dataset.turn = String(k);
    el.style.transform = `rotateY(${k * 360}deg)`;
    kick.current(i, i % 2 ? -22 : 22);
  };

  return (
    <ul
      ref={root}
      aria-label={label}
      className={`m-0 grid list-none grid-cols-4 gap-y-7 p-0 sm:grid-cols-6 xl:grid-cols-12 ${className}`}
    >
      {items.map((it, i) => {
        const long = i % 2 === 1;
        const len = long ? THREAD.long : THREAD.short;
        const base = PAPER[it.hues[0]].base;
        return (
          <li
            key={it.name}
            className="group relative flex justify-center"
            style={{ paddingTop: SAG }}
            onPointerEnter={() => turnOver(i)}
          >
            {/* this cell's dip of the thread; the cells' dips join into one garland */}
            <motion.svg
              aria-hidden
              viewBox="0 0 100 20"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-0 w-full overflow-visible"
              style={{ height: SAG + 2 }}
              initial={{ clipPath: "inset(0 100% 0 0)" }}
              animate={{
                clipPath: shown ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
              }}
              transition={{ duration: 0.3, ease: "linear", delay: i * 0.035 }}
            >
              <path
                d="M0 1 C 22 1.5, 36 19, 50 19 C 64 19, 78 1.5, 100 1"
                fill="none"
                stroke="rgba(255,247,236,.42)"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
              />
            </motion.svg>
            <span
              aria-hidden
              className="absolute left-0 top-0 h-[5px] w-[5px] -translate-x-1/2 rotate-45 bg-cream/70"
            />
            <span
              aria-hidden
              className="absolute right-0 top-0 h-[5px] w-[5px] translate-x-1/2 rotate-45 bg-cream/70"
            />

            <div
              ref={(el) => {
                swings.current[i] = el;
              }}
              className="flex origin-top flex-col items-center will-change-transform"
            >
              <motion.span
                aria-hidden
                className="block w-px origin-top bg-cream/45"
                style={{ height: len }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: shown ? 1 : 0 }}
                transition={dropSpring(i)}
              />
              <motion.div
                className="flex flex-col items-center"
                initial={{ y: -len, opacity: 0 }}
                animate={shown ? { y: 0, opacity: 1 } : { y: -len, opacity: 0 }}
                transition={dropSpring(i)}
              >
                <div className="relative h-12 w-12 [perspective:520px] sm:h-14 sm:w-14 xl:h-16 xl:w-16">
                  {/* the figure's own pool of coloured light */}
                  <span
                    aria-hidden
                    className="absolute -inset-6 rounded-full opacity-45 transition-[opacity,transform] duration-500 ease-fold group-hover:scale-125 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(closest-side, ${base}88, ${base}22 55%, transparent)`,
                    }}
                  />
                  <div
                    ref={(el) => {
                      turns.current[i] = el;
                    }}
                    className="garland-turn absolute inset-0"
                  >
                    <div className="garland-face absolute inset-0">
                      <div
                        ref={(el) => {
                          spinners.current[i] = it.spins ? el : null;
                        }}
                        className="h-full w-full"
                      >
                        <Origami
                          name={it.figure}
                          hues={it.hues}
                          assemble
                          play={shown}
                          delay={0.5 + i * 0.07}
                          className={`h-full w-full drop-shadow-[0_12px_14px_rgba(0,0,0,.45)] ${it.spins ? "scale-[0.8]" : ""}`}
                        />
                      </div>
                    </div>
                    <div className="garland-face garland-back absolute inset-0">
                      <Origami
                        name={it.figure}
                        hues={it.hues}
                        back
                        className={`h-full w-full drop-shadow-[0_12px_14px_rgba(0,0,0,.45)] ${it.spins ? "scale-[0.8]" : ""}`}
                      />
                    </div>
                  </div>
                </div>
                <span aria-hidden className="block h-2.5 w-px bg-cream/45" />
                <span
                  className="block max-w-[88px] rounded-[5px] bg-cream px-2 pb-[3px] pt-[6px] text-center font-display text-[12px] font-[600] leading-[1.15] tracking-[-0.01em] text-ink shadow-paper sm:max-w-[124px] sm:text-[13px]"
                  style={{
                    backgroundImage: `linear-gradient(${base}, ${base})`,
                    backgroundSize: "100% 3px",
                    backgroundRepeat: "no-repeat",
                  }}
                >
                  {it.name}
                </span>
              </motion.div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
