import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { budgetIntro, devLoop, tokenHabits } from "../data/portfolioData";
import { PAPER, paperVars, type Hue } from "../lib/palette";
import { DrawPath, EASE, ProjectChips, Reveal } from "../components/ink";
import { useSafeId } from "../lib/useSafeId";
import { Origami, type FigureName } from "../components/origami/Figure";
import { Section, SectionHead } from "../components/origami/Section";
import { Floater } from "../components/origami/Scenery";

/* ---------------------------------------------------------------------------
 * fig. 3 — where the tokens don't go.
 * Work flows along a line through six checks (one per habit). Most of it leaves
 * early into a tray, never billed; only a little reaches a full-price model call.
 * ------------------------------------------------------------------------- */

type Pt = [number, number];

/** Gate labels, what each tray catches, and the habit's colour — same order as `tokenHabits`. */
const GATES: { label: string; tray: [string, string]; hue: Hue; figure: FigureName }[] = [
  { label: "changed?", tray: ["same text,", "skipped"], hue: "saffron", figure: "envelope" },
  { label: "batch", tray: ["folded into", "one call"], hue: "coral", figure: "boat" },
  { label: "text first", tray: ["no vision", "needed"], hue: "jade", figure: "plane" },
  { label: "model?", tray: ["Sonnet,", "not Opus"], hue: "violet", figure: "crane" },
  { label: "budget", tray: ["over cap,", "stopped"], hue: "azure", figure: "cube" },
  { label: "check", tray: ["doubtful →", "a human"], hue: "magenta", figure: "star" },
];

type Layout = {
  view: [number, number];
  start: Pt;
  end: Pt;
  gates: Pt[];
  trays: Pt[];
  gateLabel: (g: Pt) => [number, number, "start" | "middle" | "end"];
  trayLabel: (t: Pt) => [number, number, "start" | "middle" | "end"];
  gateBox: (g: Pt) => [number, number, number, number];
  model: [number, number, number, number];
  modelLabel: [number, number, "start" | "middle" | "end"];
  startLabel: [number, number, "start" | "middle" | "end"];
  endLabel: [number, number, "start" | "middle" | "end"];
  /** past this point on the main line, a piece of work has cost a model call */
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
  trayLabel: ([x, y]) => [x, y + 34, "middle"],
  gateBox: ([x, y]) => [x - 8, y - 20, 16, 40],
  model: [474, 68, 100, 48],
  modelLabel: [524, 56, "middle"],
  startLabel: [20, 122, "start"],
  endLabel: [726, 122, "end"],
  spentAt: ([x]) => x > 524,
  note: [450, 220],
};

const TALL: Layout = {
  view: [340, 660],
  start: [130, 26],
  end: [130, 632],
  gates: [[130, 96], [130, 160], [130, 224], [130, 288], [130, 352], [130, 540]],
  trays: [[236, 96], [236, 160], [236, 224], [236, 288], [236, 352], [236, 540]],
  gateLabel: ([, y]) => [106, y + 4, "end"],
  trayLabel: ([x, y]) => [x + 22, y - 3, "start"],
  gateBox: ([x, y]) => [x - 20, y - 8, 40, 16],
  model: [100, 408, 60, 80],
  modelLabel: [92, 452, "end"],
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

/** One piece of work: a blue paper diamond, coral once it has cost a model call. */
function Dot({ L, fate, index, running }: { L: Layout; fate: number; index: number; running: boolean }) {
  const ref = useRef<SVGRectElement>(null);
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
        el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(45)`);
        // a piece that lands in a tray fades as it settles
        const landing = fate < GATES.length && t > 0.92 ? (1 - t) / 0.08 : 1;
        el.style.opacity = t > 0.001 && t < 0.999 ? String(Math.max(0, landing)) : "0";
        el.style.fill = L.spentAt([x, y]) ? PAPER.coral.deep : PAPER.azure.deep;
      },
    });
    return () => {
      controls.stop();
      el.style.opacity = "0";
    };
  }, [L, fate, index, running]);
  return <rect ref={ref} x={-3.6} y={-3.6} width={7.2} height={7.2} rx={1} style={{ opacity: 0 }} aria-hidden />;
}

const MONO = '500 12px "IBM Plex Mono", monospace';
const SANS = '400 12.5px "IBM Plex Sans", sans-serif';

function Funnel({ L, active }: { L: Layout; active: number | null }) {
  const id = useSafeId();
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const onScreen = useInView(svgRef, { amount: 0.3 });
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!onScreen || drawn) return;
    const t = window.setTimeout(() => setDrawn(true), 1400);
    return () => window.clearTimeout(t);
  }, [onScreen, drawn]);
  const running = !reduce && onScreen && drawn;
  const [mx, my, mw, mh] = L.model;
  const horizontal = L.end[0] - L.start[0] > L.end[1] - L.start[1];
  const head = horizontal
    ? `${L.end[0]},${L.end[1]} ${L.end[0] - 10},${L.end[1] - 5} ${L.end[0] - 10},${L.end[1] + 5}`
    : `${L.end[0]},${L.end[1]} ${L.end[0] - 5},${L.end[1] - 10} ${L.end[0] + 5},${L.end[1] - 10}`;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${L.view[0]} ${L.view[1]}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label="Illustration: twelve pieces of work pass six checks — changed, batch, text first, model choice, budget, check. Most leave into trays early and are never billed; two reach a full-price model call, and one of those is checked by code and sent to a human."
    >
      <defs>
        {GATES.map((g, i) => (
          <linearGradient key={i} id={`${id}-g${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={PAPER[g.hue].light} />
            <stop offset="1" stopColor={PAPER[g.hue].deep} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}-model`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={PAPER.coral.base} />
          <stop offset="1" stopColor={PAPER.magenta.deep} />
        </linearGradient>
      </defs>

      {/* main line */}
      <g className="text-ink" stroke="currentColor">
        <DrawPath d={`M${L.start[0]} ${L.start[1]} L${L.end[0]} ${L.end[1]}`} strokeWidth={1.6} duration={1.1} />
      </g>
      <motion.polygon points={head} className="fill-ink" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1 }} />

      {/* the full-price model call */}
      <motion.g initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.5, duration: 0.5, ease: EASE }}>
        <rect x={mx - 6} y={my - 6} width={mw + 12} height={mh + 12} rx={14} fill={PAPER.coral.base} opacity={0.18} />
        <rect x={mx} y={my} width={mw} height={mh} rx={10} fill={`url(#${id}-model)`} />
        <path d={`M${mx + mw * 0.65} ${my} L${mx + mw * 0.35} ${my + mh}`} stroke="rgba(255,255,255,.4)" strokeWidth={1} />
        <text x={mx + mw / 2} y={my + mh / 2 + 5} textAnchor="middle" fill="#fff" style={{ font: '600 15px "IBM Plex Mono", monospace' }}>
          $ $ $
        </text>
      </motion.g>
      <text x={L.modelLabel[0]} y={L.modelLabel[1]} textAnchor={L.modelLabel[2]} className="fill-coral-deep" style={{ font: MONO }}>
        model call
      </text>
      <text x={L.startLabel[0]} y={L.startLabel[1]} textAnchor={L.startLabel[2]} className="fill-ink-muted" style={{ font: MONO }}>
        work in
      </text>
      <text x={L.endLabel[0]} y={L.endLabel[1]} textAnchor={L.endLabel[2]} className="fill-ink" style={{ font: MONO }}>
        shipped ✓
      </text>

      {/* gates (paper tags) and trays (open paper boxes) */}
      {GATES.map((g, i) => {
        const on = active === i;
        const [bx, by, bw, bh] = L.gateBox(L.gates[i]);
        const [tx, ty] = L.trays[i];
        const [glx, gly, gla] = L.gateLabel(L.gates[i]);
        const [tlx, tly, tla] = L.trayLabel(L.trays[i]);
        return (
          <g key={g.label}>
            <g className="text-ink" stroke="currentColor" strokeOpacity={0.45}>
              <DrawPath d={`M${L.gates[i][0]} ${L.gates[i][1]} L${tx} ${ty}`} dashed strokeWidth={1.2} duration={0.6} delay={0.6 + i * 0.08} />
            </g>
            <motion.g
              style={{ originX: 0.5, originY: 0.5 }}
              initial={{ opacity: 0, scale: 0.4 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.3 + i * 0.08 }}
            >
              {on && <rect x={bx - 5} y={by - 5} width={bw + 10} height={bh + 10} rx={7} fill={PAPER[g.hue].base} opacity={0.35} />}
              <rect x={bx} y={by} width={bw} height={bh} rx={4} fill={`url(#${id}-g${i})`} stroke={on ? "var(--ink)" : "none"} strokeWidth={1.5} />
            </motion.g>
            <motion.g initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.8 + i * 0.08 }}>
              <rect x={tx - 16} y={ty - 9} width={32} height={20} rx={2} fill={PAPER[g.hue].light} />
              <polygon points={`${tx - 16},${ty - 9} ${tx - 9},${ty - 17} ${tx - 1},${ty - 9}`} fill={PAPER[g.hue].base} />
              <polygon points={`${tx + 1},${ty - 9} ${tx + 9},${ty - 17} ${tx + 16},${ty - 9}`} fill={PAPER[g.hue].deep} />
            </motion.g>
            <text x={glx} y={gly} textAnchor={gla} className={on ? "fill-ink" : "fill-ink-muted"} style={{ font: MONO }}>
              {g.label}
            </text>
            <text x={tlx} y={tly} textAnchor={tla} className={on ? "fill-ink" : "fill-ink-muted"} style={{ font: SANS }}>
              <tspan x={tlx}>{g.tray[0]}</tspan>
              <tspan x={tlx} dy={15}>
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
          className="fill-violet-deep"
          style={{ font: '700 17px "Kalam", cursive' }}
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

/* ------------------------------- habit cards ------------------------------- */

/** Front: the habit in a few words. Back: how, and where it's used. Hover, focus or tap to turn it over. */
function Habit({ i, active, setActive }: { i: number; active: boolean; setActive: (i: number | null) => void }) {
  const h = tokenHabits[i];
  const g = GATES[i];
  const [flipped, setFlipped] = useState(false);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped((f) => !f);
    }
  };
  const reduce = useReducedMotion();
  return (
    <motion.li
      className="h-[250px]"
      style={{ transformOrigin: "50% 0%", transformPerspective: 1000 }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -80 }}
      whileInView={{ opacity: 1, rotateX: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 90, damping: 15, delay: (i % 3) * 0.08 }}
    >
      <div
        tabIndex={0}
        onMouseEnter={() => setActive(i)}
        onMouseLeave={() => setActive(null)}
        onFocus={() => setActive(i)}
        onBlur={() => setActive(null)}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={onKey}
        className={`flip flip-hover h-full cursor-pointer rounded-3xl ${flipped ? "is-flipped" : ""} ${active ? "ring-2 ring-ink/80 ring-offset-4 ring-offset-washi" : ""}`}
      >
        <div className="flip-inner rounded-3xl">
          <div className="flip-face paper grain flex flex-col rounded-3xl p-6 text-ink shadow-paper" style={paperVars(g.hue)}>
            <div className="flex items-start justify-between">
              <span aria-hidden className="font-mono text-[12px] font-medium opacity-70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Origami name={g.figure} hues={[g.hue, "violet"]} className="h-14 w-14 drop-shadow-[0_8px_10px_rgba(23,21,46,.25)]" />
            </div>
            <p className="m-0 mt-auto font-display text-[24px] font-[620] leading-[1.12] tracking-[-0.015em]">{h.title}</p>
            <span aria-hidden className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.1em] opacity-60">
              ↻ turn over
            </span>
          </div>
          <div className="flip-face flip-back flex flex-col rounded-3xl bg-white p-6 shadow-paper ring-1 ring-ink/5">
            <span aria-hidden className="paper-flat block h-1.5 w-12 rounded-full" style={paperVars(g.hue)} />
            <p className="m-0 mt-4 text-[16.5px] leading-relaxed text-ink">{h.body}</p>
            <ProjectChips tags={h.usedIn} className="mt-auto" />
          </div>
        </div>
      </div>
    </motion.li>
  );
}

/* --------------------------------- dev loop --------------------------------- */

const LOOP_HUES: Hue[] = ["saffron", "coral", "violet", "jade", "azure"];
const LOOP_DUR = 10; // s per lap

/** The loop I ship in: five stations on a ring, with a paper plane lapping it. */
function LoopRing() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const play = inView && !reduce;
  const cx = 260;
  const cy = 210;
  const R = 118;
  const n = devLoop.steps.length;
  return (
    <svg ref={ref} viewBox="0 0 520 420" className="h-auto w-full overflow-visible" role="img" aria-label={`A loop: ${devLoop.steps.join(", then ")}, then the next change.`}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--ink)" strokeOpacity={0.14} strokeWidth={14} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--ink)" strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="3 8" />
      <text x={cx} y={cy - 4} textAnchor="middle" className="fill-ink" style={{ font: '600 22px "Fraunces", serif' }}>
        ↺
      </text>
      <text x={cx} y={cy + 20} textAnchor="middle" className="fill-ink-muted" style={{ font: '500 11.5px "IBM Plex Mono", monospace', letterSpacing: "0.08em" }}>
        EVERY CHANGE
      </text>

      {devLoop.steps.map((s, k) => {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
        const x = cx + Math.cos(a) * R;
        const y = cy + Math.sin(a) * R;
        const lx = cx + Math.cos(a) * (R + 50);
        const ly = cy + Math.sin(a) * (R + 50) + 5;
        const anchor = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
        // when the plane (starting at 3 o'clock, clockwise) reaches this station
        const deg = ((((a * 180) / Math.PI) % 360) + 360) % 360;
        const arrive = (deg / 360) * LOOP_DUR;
        return (
          <g key={s}>
            <circle
              cx={x}
              cy={y}
              r={27}
              fill={PAPER[LOOP_HUES[k]].base}
              className="loop-node"
              style={{ animationDelay: `${arrive - LOOP_DUR}s`, animationPlayState: play ? "running" : "paused" } as CSSProperties}
            />
            <path d={`M${x - 27} ${y} A27 27 0 0 1 ${x + 27} ${y} Z`} fill="#fff" fillOpacity={0.22} />
            <text x={x} y={y + 6} textAnchor="middle" className="fill-ink" style={{ font: '650 17px "Fraunces", serif' }}>
              {k + 1}
            </text>
            <text x={lx} y={ly} textAnchor={anchor} className="fill-ink" style={{ font: '600 14px "IBM Plex Sans", sans-serif' }}>
              {s}
            </text>
          </g>
        );
      })}

      {/* the plane, lapping the ring */}
      <g className="spin-slow" style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box", "--dur": `${LOOP_DUR}s`, animationPlayState: play ? "running" : "paused" } as CSSProperties}>
        <g transform={`translate(${cx + R} ${cy}) rotate(90) scale(1.6)`}>
          <polygon points="8,0 -6,-5 -3,0" fill={PAPER.coral.light} />
          <polygon points="8,0 -3,0 -6,5" fill={PAPER.coral.deep} />
        </g>
      </g>
    </svg>
  );
}

function DevLoop() {
  return (
    <Reveal className="mt-20 md:mt-28">
      <div className="relative grid items-center gap-8 overflow-hidden rounded-[32px] bg-white/70 p-6 shadow-lifted ring-1 ring-ink/5 backdrop-blur-sm sm:p-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="mx-auto w-full max-w-[520px]">
          <LoopRing />
        </div>
        <div>
          <h3 className="text-[clamp(28px,3vw,40px)] font-[620] leading-[1.05] tracking-[-0.02em]">{devLoop.title}</h3>
          <p className="mt-3 text-[16.5px] text-ink-muted">Agents write a lot of my code. None of it ships unreviewed.</p>
          <ul className="m-0 mt-6 list-none space-y-2.5 p-0">
            {devLoop.proof.map((p, i) => (
              <motion.li
                key={p.label}
                className="flex items-center gap-3 rounded-2xl bg-washi px-4 py-3 ring-1 ring-ink/5"
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.5, ease: EASE, delay: i * 0.08 }}
              >
                <span className="paper-flat grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-[11px] font-semibold text-ink" style={paperVars(LOOP_HUES[i])}>
                  ✓
                </span>
                <span className="text-[15px] leading-snug text-ink">{p.label}</span>
                <ProjectChips tags={[p.project]} className="ml-auto shrink-0" />
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </Reveal>
  );
}

/* -------------------------------- section -------------------------------- */

export default function TokenDiscipline() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <Section id="budget" stage="dawn" edge labelledBy="budget-title" className="pb-24 pt-20 md:pb-32 md:pt-28">
      <Floater name="boat" hues={["saffron", "coral"]} className="right-[6%] top-[6%] hidden md:block" size={70} depth={18} scroll={120} rotate={-6} />
      <Floater name="crane" hues={["jade", "azure"]} className="left-[3%] top-[44%] hidden xl:block" size={52} depth={-16} scroll={90} rotate={8} dur={11} />

      <div className="page relative">
        <SectionHead id="budget-title" index="02" label="AI, on a budget" title={budgetIntro.title} lede={budgetIntro.body} hue="saffron" />

        <Reveal>
          <div className="relative rounded-[32px] bg-white p-5 shadow-lifted ring-1 ring-ink/5 sm:p-8 md:p-10">
            <p className="label mb-6 text-[11px] text-ink-faint">fig. 3 — where the tokens don't go (illustrative)</p>
            <div className="mx-auto hidden max-w-[920px] sm:block">
              <Funnel L={WIDE} active={active} />
            </div>
            <div className="mx-auto max-w-[360px] sm:hidden">
              <Funnel L={TALL} active={active} />
            </div>
          </div>
        </Reveal>

        <ol className="m-0 mt-12 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {tokenHabits.map((h, i) => (
            <Habit key={h.title} i={i} active={active === i} setActive={setActive} />
          ))}
        </ol>

        <DevLoop />
      </div>
    </Section>
  );
}
