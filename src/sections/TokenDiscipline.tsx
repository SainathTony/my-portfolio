import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { budgetIntro, devLoop, tokenHabits } from "../data/portfolioData";
import { roughArrow, roughLine, roughRect } from "../lib/sketch";
import { DrawPath, EASE, HandRule, ProjectChips, Reveal, SectionHeader, Tape } from "../components/ink";

/* ---------------------------------------------------------------------------
 * fig. 3 — where the tokens don't go.
 * Work flows along a line through six checks (one per habit). Most of it leaves
 * early into a tray, never billed; only a little reaches a full-price model call.
 * ------------------------------------------------------------------------- */

type Pt = [number, number];

/** Gate labels and what each tray catches — same order as `tokenHabits`. */
const GATES: { label: string; tray: [string, string] }[] = [
  { label: "changed?", tray: ["same text,", "skipped"] },
  { label: "batch", tray: ["folded into", "one call"] },
  { label: "text first", tray: ["no vision", "needed"] },
  { label: "model?", tray: ["Sonnet,", "not Opus"] },
  { label: "budget", tray: ["over cap,", "stopped"] },
  { label: "check", tray: ["doubtful →", "a human"] },
];

type Layout = {
  view: [number, number];
  start: Pt;
  end: Pt;
  gates: Pt[];
  trays: Pt[];
  /** where the gate label sits, and its anchor */
  gateLabel: (g: Pt) => [number, number, "start" | "middle" | "end"];
  trayLabel: (t: Pt) => [number, number, "start" | "middle" | "end"];
  gateBox: (g: Pt) => [number, number, number, number];
  model: [number, number, number, number];
  modelLabel: [number, number, "start" | "middle" | "end"];
  startLabel: [number, number, "start" | "middle" | "end"];
  endLabel: [number, number, "start" | "middle" | "end"];
  /** progress along the main line past which a dot counts as "spent" */
  spentAt: (p: Pt) => boolean;
  note?: [number, number];
};

const WIDE: Layout = {
  view: [740, 290],
  start: [20, 92],
  end: [726, 92],
  gates: [[112, 92], [188, 92], [264, 92], [340, 92], [416, 92], [632, 92]],
  trays: [[112, 212], [188, 212], [264, 212], [340, 212], [416, 212], [632, 212]],
  gateLabel: ([x]) => [x, 58, "middle"],
  trayLabel: ([x, y]) => [x, y + 32, "middle"],
  gateBox: ([x, y]) => [x - 7, y - 19, 14, 38],
  model: [474, 70, 100, 44],
  modelLabel: [524, 58, "middle"],
  startLabel: [20, 122, "start"],
  endLabel: [726, 122, "end"],
  spentAt: ([x]) => x > 524,
  note: [452, 217],
};

const TALL: Layout = {
  view: [340, 660],
  start: [130, 26],
  end: [130, 632],
  gates: [[130, 96], [130, 160], [130, 224], [130, 288], [130, 352], [130, 540]],
  trays: [[236, 96], [236, 160], [236, 224], [236, 288], [236, 352], [236, 540]],
  gateLabel: ([, y]) => [108, y + 4, "end"],
  trayLabel: ([x, y]) => [x + 18, y - 3, "start"],
  gateBox: ([x, y]) => [x - 19, y - 7, 38, 14],
  model: [102, 410, 56, 76],
  modelLabel: [94, 452, "end"],
  startLabel: [130, 14, "middle"],
  endLabel: [130, 654, "middle"],
  spentAt: ([, y]) => y > 448,
};

/** Twelve pieces of work per loop, and where each one leaves (6 = all the way through). */
const FATES = [0, 2, 6, 0, 1, 3, 0, 5, 4, 1, 0, 2];
const SPAWN_EVERY = 0.42; // s
const SPEED = 250; // px / s
const CYCLE = FATES.length * SPAWN_EVERY;

function polyline(L: Layout, fate: number): Pt[] {
  if (fate >= GATES.length) return [L.start, L.end];
  return [L.start, L.gates[fate], L.trays[fate]];
}

function lengths(pts: Pt[]) {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  return { segs, total: segs.reduce((a, b) => a + b, 0) };
}

function pointAt(pts: Pt[], segs: number[], dist: number): Pt {
  let d = dist;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const t = segs[i] ? Math.min(1, d / segs[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
    }
    d -= segs[i];
  }
  return pts[pts.length - 1];
}

/** One piece of work: blue while it's just work, vermilion once it has cost a model call. */
function Dot({ L, fate, index, running }: { L: Layout; fate: number; index: number; running: boolean }) {
  const ref = useRef<SVGCircleElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!running || !el) return;
    const pts = polyline(L, fate);
    const { segs, total } = lengths(pts);
    const duration = total / SPEED;
    const controls = animate(0, 1, {
      duration,
      delay: index * SPAWN_EVERY,
      ease: "linear",
      repeat: Infinity,
      repeatDelay: CYCLE - duration,
      onUpdate: (t) => {
        const [x, y] = pointAt(pts, segs, t * total);
        el.setAttribute("cx", x.toFixed(1));
        el.setAttribute("cy", y.toFixed(1));
        // a dot that lands in a tray fades as it settles
        const landing = fate < GATES.length && t > 0.92 ? (1 - t) / 0.08 : 1;
        el.style.opacity = t > 0.001 && t < 0.999 ? String(Math.max(0, landing)) : "0";
        el.style.fill = L.spentAt([x, y]) ? "var(--vermilion)" : "var(--fountain)";
      },
    });
    return () => {
      controls.stop();
      el.style.opacity = "0";
    };
  }, [L, fate, index, running]);
  return <circle ref={ref} r={3.6} style={{ opacity: 0 }} aria-hidden />;
}

const MONO = '500 12px "IBM Plex Mono", monospace';
const SANS = '400 12.5px "IBM Plex Sans", sans-serif';

function Funnel({ L, active }: { L: Layout; active: number | null }) {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const onScreen = useInView(svgRef, { amount: 0.3 });
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!onScreen || drawn) return;
    const t = window.setTimeout(() => setDrawn(true), 1600);
    return () => window.clearTimeout(t);
  }, [onScreen, drawn]);
  const running = !reduce && onScreen && drawn;

  const main = roughArrow(L.start[0], L.start[1], L.end[0], L.end[1], 0, 300, 10);
  const [mx, my, mw, mh] = L.model;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${L.view[0]} ${L.view[1]}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label="Illustration: twelve pieces of work pass six checks — changed, batch, text first, model choice, budget, check. Most leave into trays early and are never billed; two reach a full-price model call, and one of those is checked by code and sent to a human."
    >
      {/* main line */}
      <g className="text-ink" stroke="currentColor">
        <DrawPath d={main.shaft} strokeWidth={1.5} duration={1.1} />
        <DrawPath d={main.head} strokeWidth={1.5} duration={0.2} delay={1.0} />
      </g>

      {/* the full-price model call */}
      <rect x={mx} y={my} width={mw} height={mh} fill="rgba(200,64,42,0.07)" />
      <g stroke="var(--vermilion)">
        <DrawPath d={roughRect(mx, my, mw, mh, 77, 1.4)} strokeWidth={1.7} duration={0.8} delay={0.5} />
      </g>
      <text x={L.modelLabel[0]} y={L.modelLabel[1]} textAnchor={L.modelLabel[2]} className="fill-vermilion" style={{ font: MONO }}>
        model call
      </text>
      <text x={L.startLabel[0]} y={L.startLabel[1]} textAnchor={L.startLabel[2]} className="fill-ink-muted" style={{ font: MONO }}>
        work in
      </text>
      <text x={L.endLabel[0]} y={L.endLabel[1]} textAnchor={L.endLabel[2]} className="fill-ink" style={{ font: MONO }}>
        shipped ✓
      </text>

      {/* gates and trays */}
      {GATES.map((g, i) => {
        const on = active === i;
        const [bx, by, bw, bh] = L.gateBox(L.gates[i]);
        const [tx, ty] = L.trays[i];
        const [glx, gly, gla] = L.gateLabel(L.gates[i]);
        const [tlx, tly, tla] = L.trayLabel(L.trays[i]);
        const tall = tla === "start";
        return (
          <g key={g.label}>
            <rect
              x={bx - 4}
              y={by - 4}
              width={bw + 8}
              height={bh + 8}
              fill={on ? "rgba(242,222,107,0.75)" : "transparent"}
              style={{ transition: "fill 200ms ease" }}
            />
            <rect x={bx} y={by} width={bw} height={bh} fill="var(--paper-raised)" />
            <g className="text-ink" stroke="currentColor">
              <DrawPath d={roughRect(bx, by, bw, bh, 200 + i, 1)} strokeWidth={on ? 2 : 1.4} duration={0.5} delay={0.3 + i * 0.08} />
              <DrawPath d={roughLine(L.gates[i][0], L.gates[i][1], tx, ty, 220 + i, 1)} dashed strokeWidth={1.1} duration={0.6} delay={0.6 + i * 0.08} />
              <DrawPath d={roughRect(tx - 14, ty - 9, 28, 18, 240 + i, 1)} strokeWidth={1.2} duration={0.5} delay={0.8 + i * 0.08} />
            </g>
            <text x={glx} y={gly} textAnchor={gla} className={on ? "fill-ink" : "fill-ink-muted"} style={{ font: MONO }}>
              {g.label}
            </text>
            <text x={tlx} y={tly} textAnchor={tla} className={on ? "fill-ink" : "fill-ink-muted"} style={{ font: SANS }}>
              <tspan x={tlx}>{g.tray[0]}</tspan>
              <tspan x={tlx} dy={tall ? 15 : 15}>
                {g.tray[1]}
              </tspan>
            </text>
          </g>
        );
      })}

      {L.note && (
        <motion.text
          x={L.note[0]}
          y={L.note[1]}
          className="fill-fountain"
          style={{ font: '400 16px "Kalam", cursive' }}
          transform={`rotate(-4 ${L.note[0]} ${L.note[1]})`}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.4, duration: 0.4 }}
        >
          ← never billed
        </motion.text>
      )}

      {FATES.map((f, i) => (
        <Dot key={i} L={L} fate={f} index={i} running={running} />
      ))}
    </svg>
  );
}

/* ------------------------------- dev loop ------------------------------- */

function LoopArrow({ seed }: { seed: number }) {
  const a = roughArrow(2, 9, 30, 9, 0.08, seed, 7);
  return (
    <svg aria-hidden viewBox="0 0 34 18" className="h-[18px] w-[34px] shrink-0 rotate-90 overflow-visible text-ink/70 md:rotate-0">
      <g stroke="currentColor">
        <DrawPath d={a.shaft} strokeWidth={1.4} duration={0.35} delay={0.2 + seed * 0.02} />
        <DrawPath d={a.head} strokeWidth={1.4} duration={0.15} delay={0.5 + seed * 0.02} />
      </g>
    </svg>
  );
}

function DevLoop() {
  return (
    <Reveal className="mt-14 md:mt-16">
      <div className="sheet px-6 py-7 sm:px-8">
        <h3 className="m-0 text-[24px] font-[560] leading-tight tracking-[-0.01em]">{devLoop.title}</h3>
        <ol className="m-0 mt-5 flex list-none flex-col items-start gap-2 p-0 md:flex-row md:flex-wrap md:items-center md:gap-3">
          {devLoop.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2 md:gap-3">
              <motion.span
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-ink/70 bg-paper-raised px-3 font-mono text-[12.5px] uppercase tracking-[0.06em] text-ink"
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.4, ease: EASE, delay: i * 0.12 }}
              >
                <span className="text-vermilion">{i + 1}</span>
                {s}
              </motion.span>
              {i < devLoop.steps.length - 1 && <LoopArrow seed={i + 1} />}
            </li>
          ))}
          <li className="font-mono text-[12px] text-ink-faint md:ml-1">↺ next change</li>
        </ol>
        <p className="m-0 mt-5 max-w-[80ch] text-[15.5px] leading-relaxed text-ink-muted">{devLoop.evidence}</p>
      </div>
    </Reveal>
  );
}

/* -------------------------------- section -------------------------------- */

export default function TokenDiscipline() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section id="budget" aria-labelledby="budget-title" className="relative scroll-mt-16 pb-4 pt-16 md:pt-20">
      <div className="page">
        <SectionHeader id="budget-title" index="02" label="AI, on a budget" title={budgetIntro.title}>
          {budgetIntro.body}
        </SectionHeader>

        <Reveal>
          <div className="paper-graph relative rounded-[2px] p-5 shadow-sheet sm:p-8 md:p-10">
            <Tape className="-top-3 left-1/2 -translate-x-1/2" rotate={-2} width={110} />
            <p className="label mb-5 text-[11.5px]">fig. 3 — where the tokens don't go (illustrative)</p>
            <div className="mx-auto hidden max-w-[900px] sm:block">
              <Funnel L={WIDE} active={active} />
            </div>
            <div className="mx-auto max-w-[360px] sm:hidden">
              <Funnel L={TALL} active={active} />
            </div>
          </div>
        </Reveal>

        <ol className="m-0 mt-10 grid list-none gap-x-10 gap-y-2 p-0 md:grid-cols-2 lg:grid-cols-3">
          {tokenHabits.map((h, i) => (
            <motion.li
              key={h.title}
              tabIndex={0}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={`relative rounded-[2px] border-t border-dashed border-ink/20 py-5 pl-11 pr-3 transition-colors duration-200 ${
                active === i ? "bg-[rgba(242,222,107,0.28)]" : ""
              }`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, ease: EASE, delay: (i % 3) * 0.06 }}
            >
              <span aria-hidden className="absolute left-2 top-[22px] font-mono text-[12px] text-vermilion">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="m-0 font-display text-[20px] font-[560] leading-snug tracking-[-0.01em]">{h.title}</p>
              <p className="m-0 mt-1.5 text-[15.5px] leading-relaxed text-ink-muted">{h.body}</p>
              <ProjectChips tags={h.usedIn} className="mt-3" />
            </motion.li>
          ))}
        </ol>

        <DevLoop />
      </div>

      <div className="page mt-16 md:mt-24">
        <HandRule seed={131} />
      </div>
    </section>
  );
}
