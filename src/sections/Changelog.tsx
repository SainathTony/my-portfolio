import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { changelogIntro, revisions } from "../data/portfolioData";
import type { Revision } from "../types/portfolio";
import { rng } from "../lib/sketch";
import { paperVars, type Hue } from "../lib/palette";
import { DrawPath, ProjectChips } from "../components/ink";
import { Section, SectionHead } from "../components/origami/Section";
import { Floater } from "../components/origami/Scenery";

/** Crumpled paper: a jittered grid of facets, each catching a slightly different light. */
function Crumple({ seed }: { seed: number }) {
  const r = rng(seed);
  const cols = 6;
  const rows = 4;
  const P: [number, number][][] = [];
  for (let y = 0; y <= rows; y++) {
    P.push([]);
    for (let x = 0; x <= cols; x++) {
      const edgeX = x === 0 || x === cols;
      const edgeY = y === 0 || y === rows;
      P[y].push([(x / cols) * 300 + (edgeX ? 0 : (r() - 0.5) * 34), (y / rows) * 200 + (edgeY ? 0 : (r() - 0.5) * 34)]);
    }
  }
  const tris: { d: string; o: number; w: boolean }[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const a = P[y][x];
      const b = P[y][x + 1];
      const c = P[y + 1][x + 1];
      const d = P[y + 1][x];
      const flip = r() > 0.5;
      const t1 = flip ? [a, b, c] : [a, b, d];
      const t2 = flip ? [a, c, d] : [b, c, d];
      for (const t of [t1, t2]) {
        tris.push({ d: t.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" "), o: 0.02 + r() * 0.09, w: r() > 0.55 });
      }
    }
  }
  return (
    <svg aria-hidden viewBox="0 0 300 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
      {tris.map((t, i) => (
        <polygon key={i} points={t.d} fill={t.w ? "#fff" : "#2a1e3c"} fillOpacity={t.w ? t.o * 2.2 : t.o} stroke="rgba(255,255,255,.25)" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

const AFTER_HUES: Hue[] = ["jade", "azure", "leaf", "sky", "violet", "saffron"];

/**
 * One fix. It starts as the crumpled "before"; when it comes into view a pen strikes it
 * through and the sheet turns over to the smooth "after". Hover or tap to peek back.
 */
function Fix({ r, i }: { r: Revision; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [struck, setStruck] = useState(false);
  const [turned, setTurned] = useState(false);
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    if (!inView) return;
    const lag = reduce ? 0 : (i % 3) * 180;
    const a = window.setTimeout(() => setStruck(true), lag + 200);
    const b = window.setTimeout(() => setTurned(true), lag + (reduce ? 200 : 1100));
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [inView, i, reduce]);

  const showAfter = turned !== peek;
  const toggle = () => setPeek((p) => !p);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };
  const hue = AFTER_HUES[i % AFTER_HUES.length];

  return (
    <li
      ref={ref}
      tabIndex={0}
      onClick={toggle}
      onKeyDown={onKey}
      onMouseEnter={() => turned && setPeek(true)}
      onMouseLeave={() => setPeek(false)}
      className={`flip h-[270px] cursor-pointer rounded-3xl ${showAfter ? "is-flipped" : ""}`}
    >
      <div className="flip-inner rounded-3xl">
        {/* before */}
        <div className="flip-face flex flex-col overflow-hidden rounded-3xl bg-[#EFE3E6] p-6 shadow-paper ring-1 ring-ink/5">
          <Crumple seed={300 + i * 17} />
          <div className="relative flex items-center justify-between gap-2">
            <ProjectChips tags={[r.project]} />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-coral-deep">Before</span>
          </div>
          <p className="relative m-0 mt-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-muted">{r.area}</p>
          <p className="relative m-0 mt-auto text-[18px] leading-snug text-ink/75">
            <span className="sr-only">Before: </span>
            <span className={`strike ${struck ? "is-on" : ""}`}>{r.before}</span>
          </p>
        </div>
        {/* after */}
        <div className="flip-face flip-back paper grain flex flex-col rounded-3xl p-6 text-ink shadow-lifted" style={paperVars(hue)}>
          <div className="relative flex items-center justify-between gap-2">
            <ProjectChips tags={[r.project]} tone="paper" />
            <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
              <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
                <circle cx="10" cy="10" r="9.5" fill="#17152E" />
                {turned && <DrawPath d="M5.5 10.5 L8.6 13.4 L14.5 6.8" stroke="#fff" strokeWidth={2} duration={0.4} delay={0.5} />}
              </svg>
              After
            </span>
          </div>
          <p className="relative m-0 mt-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink/70">{r.area}</p>
          <p className="relative m-0 mt-auto text-[16.5px] font-medium leading-snug">
            <span className="sr-only">After: </span>
            {r.after}
          </p>
        </div>
      </div>
    </li>
  );
}

export default function Changelog() {
  return (
    <Section id="changelog" stage="mint" labelledBy="changelog-title" className="pb-24 pt-16 md:pb-32 md:pt-24">
      <Floater name="star" hues={["saffron", "coral"]} className="right-[5%] top-[8%] hidden md:block" size={64} depth={16} scroll={110} rotate={12} />

      <div className="page relative">
        <SectionHead id="changelog-title" index="04" label="Changelog" title={changelogIntro.title} lede="Fixes I chose to make on systems I was responsible for. Each one turns over from before to after — hover or tap to look back." hue="jade" />
        <ol className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {revisions.map((r, i) => (
            <Fix key={r.area} r={r} i={i} />
          ))}
        </ol>
      </div>
    </Section>
  );
}
