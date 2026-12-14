import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { earlier, education, roles } from "../data/portfolioData";
import type { RoleGroup } from "../types/portfolio";
import { paperVars, type Hue } from "../lib/palette";
import { useMediaQuery, useMounted } from "../lib/motion";
import { EASE } from "../components/ink";
import { Origami, type FigureName } from "../components/origami/Figure";
import { Section, SectionHead } from "../components/origami/Section";
import { Shards } from "../components/origami/Scenery";

/* One panel per chapter, oldest first, so the screen reads left → right like the career did. */
type Chapter = {
  id: string;
  when: string;
  org: string;
  title: string;
  chips: string[];
  hue: Hue;
  figure: FigureName;
  now?: boolean;
  /** what the detail sheet shows */
  summary?: string;
  groups?: RoleGroup[];
  bullets?: string[];
  stack?: string[];
};

const [everest, thoughtworks] = roles;

const CHAPTERS: Chapter[] = [
  {
    id: "education",
    when: education.when,
    org: education.org,
    title: education.title,
    chips: ["IIIT Basar", "CSE"],
    hue: "saffron",
    figure: "star",
    summary: education.text,
  },
  {
    id: "earlier",
    when: earlier.when,
    org: "Internships",
    title: earlier.title,
    chips: earlier.orgs,
    hue: "jade",
    figure: "boat",
    summary: earlier.text,
  },
  {
    id: thoughtworks.id,
    when: thoughtworks.when,
    org: thoughtworks.company,
    title: thoughtworks.title,
    chips: thoughtworks.highlights,
    hue: "azure",
    figure: "cube",
    summary: thoughtworks.summary,
    bullets: thoughtworks.bullets,
    stack: thoughtworks.stack,
  },
  {
    id: everest.id,
    when: everest.when,
    org: everest.company,
    title: everest.title,
    chips: everest.highlights,
    hue: "coral",
    figure: "crane",
    now: true,
    summary: everest.summary,
    groups: everest.groups,
    bullets: everest.bullets,
    stack: everest.stack,
  },
];

/**
 * A panel of the folding screen. Neighbours turn in opposite directions about their
 * centres; sliding each one in by w·(1 − cos θ) keeps their shared edges touching.
 */
function Panel({
  ch,
  i,
  n,
  theta,
  folding,
  selected,
  onSelect,
  onKey,
}: {
  ch: Chapter;
  i: number;
  n: number;
  theta: MotionValue<number>;
  folding: boolean;
  selected: boolean;
  onSelect: () => void;
  onKey: (e: KeyboardEvent) => void;
}) {
  const sign = i % 2 ? -1 : 1;
  const rotateY = useTransform(theta, (t) => (folding ? sign * t : 0));
  const x = useTransform(theta, (t) => (folding ? `${((n - 1) / 2 - i) * (1 - Math.cos((t * Math.PI) / 180)) * 100}%` : "0%"));
  const light = useTransform(theta, (t) => (folding ? (t / 70) * (sign > 0 ? 0.28 : 0) : 0));
  const dark = useTransform(theta, (t) => (folding ? (t / 70) * (sign < 0 ? 0.42 : 0) : 0));

  return (
    <motion.button
      type="button"
      role="tab"
      id={`tab-${ch.id}`}
      aria-selected={selected}
      aria-controls="chapter-panel"
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKey}
      className={`paper grain group relative flex h-[300px] flex-col p-5 text-left text-ink outline-offset-4 md:h-[360px] md:p-6 ${
        selected ? "z-10" : ""
      } ${i === 0 ? "md:rounded-l-[26px]" : ""} ${i === n - 1 ? "md:rounded-r-[26px]" : ""} rounded-[22px] md:rounded-none`}
      style={{ ...(paperVars(ch.hue) as Record<string, string>), rotateY, x }}
    >
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-white" style={{ opacity: light }} />
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-night-900" style={{ opacity: dark }} />
      {selected && <motion.span layoutId="chapter-ring" aria-hidden className="pointer-events-none absolute inset-2 rounded-[18px] ring-2 ring-ink/80" transition={{ duration: 0.4, ease: EASE }} />}

      <span className="relative flex items-center justify-between">
        <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.1em]">{ch.when}</span>
        {ch.now && (
          <span className="flex items-center gap-1.5 rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-cream">
            <span className="live-dot h-1.5 w-1.5" aria-hidden /> now
          </span>
        )}
      </span>
      <span className="relative mt-4 block font-display text-[26px] font-[650] leading-[1.02] tracking-[-0.025em] md:text-[28px]">{ch.org}</span>
      <span className="relative mt-1.5 block text-[14.5px] font-medium text-ink/75">{ch.title}</span>

      <Origami name={ch.figure} hues={[ch.hue === "coral" ? "violet" : "coral", "saffron"]} className="relative mx-auto my-auto h-20 w-20 drop-shadow-[0_14px_16px_rgba(23,21,46,.3)] transition-transform duration-500 ease-fold group-hover:-translate-y-1.5 group-hover:rotate-3 md:h-24 md:w-24" />

      <span className="relative flex flex-wrap gap-1.5">
        {ch.chips.map((c) => (
          <span key={c} className="chip bg-white/55 normal-case tracking-normal text-ink">
            {c}
          </span>
        ))}
      </span>
    </motion.button>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="m-0 list-none space-y-2.5 p-0">
      {items.map((b) => (
        <li key={b} className="relative pl-6 text-[16px] leading-relaxed text-cream/85">
          <span aria-hidden className="absolute left-0 top-[0.55em] h-2 w-2 rotate-45 rounded-[1px] bg-saffron" />
          {b}
        </li>
      ))}
    </ul>
  );
}

/** The selected chapter, unfolded under the screen. */
function Detail({ ch }: { ch: Chapter }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={ch.id}
      id="chapter-panel"
      role="tabpanel"
      aria-labelledby={`tab-${ch.id}`}
      className="rounded-[26px] bg-white/[0.05] p-6 ring-1 ring-white/10 backdrop-blur-sm sm:p-9"
      style={{ transformOrigin: "50% 0%", transformPerspective: 1200 }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -50 }}
      animate={{ opacity: 1, rotateX: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 120, damping: 18 }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-[clamp(26px,3vw,38px)] font-[620] leading-tight tracking-[-0.02em] text-cream">
          {ch.title} <span className="text-cream-muted">· {ch.org}</span>
        </h3>
        <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-cream-muted">{ch.when}</span>
      </div>
      {ch.summary && <p className="mt-3 max-w-[70ch] text-[16.5px] italic leading-relaxed text-cream-muted">{ch.summary}</p>}

      {ch.groups && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {ch.groups.map((g, i) => (
            <div key={g.client} className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
              <p className="m-0 flex items-center gap-2">
                <span className="paper-flat chip font-semibold text-ink" style={paperVars((["coral", "jade", "magenta"] as Hue[])[i % 3])}>
                  {g.client}
                </span>
                {g.when && <span className="font-mono text-[11px] text-cream-faint">{g.when}</span>}
              </p>
              <div className="mt-4">
                <Bullets items={g.bullets} />
              </div>
            </div>
          ))}
        </div>
      )}
      {ch.bullets && (
        <div className="mt-6">
          <Bullets items={ch.bullets} />
        </div>
      )}
      {ch.stack && <p className="m-0 mt-6 font-mono text-[12px] leading-relaxed text-cream-faint">{ch.stack.join(" · ")}</p>}
    </motion.div>
  );
}

export default function Experience() {
  const strip = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const mounted = useMounted();
  // unfolds as the screen rises into view; flat on the server, on phones and under reduced motion
  const folding = mounted && wide && !reduce;
  const { scrollYProgress } = useScroll({ target: strip, offset: ["start 0.95", "start 0.35"] });
  const theta = useTransform(scrollYProgress, [0, 1], [64, 0], { clamp: true });
  const [sel, setSel] = useState(CHAPTERS.length - 1);

  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k !== "ArrowRight" && k !== "ArrowLeft" && k !== "ArrowDown" && k !== "ArrowUp" && k !== "Home" && k !== "End") return;
    e.preventDefault();
    const last = CHAPTERS.length - 1;
    const next = k === "Home" ? 0 : k === "End" ? last : k === "ArrowRight" || k === "ArrowDown" ? (sel + 1) % CHAPTERS.length : (sel - 1 + CHAPTERS.length) % CHAPTERS.length;
    setSel(next);
    document.getElementById(`tab-${CHAPTERS[next].id}`)?.focus();
  };

  return (
    <Section id="experience" stage="dusk" edge labelledBy="experience-title" className="pb-24 pt-20 md:pb-32 md:pt-28">
      <Shards seed={41} count={8} hues={["magenta", "violet", "azure"]} size={[70, 180]} blur={12} opacity={0.28} scroll={60} depth={-10} />
      <Shards seed={47} count={7} hues={["saffron", "coral", "jade"]} size={[14, 36]} scroll={140} depth={22} opacity={0.8} avoid={[150, 0, 1450, 1000]} />

      <div className="page relative">
        <SectionHead id="experience-title" index="05" label="Experience" title="Where I learned it." lede="Six years, four chapters. Pick one to unfold it." hue="magenta" tone="dark" />

        <div ref={strip}>
          {/* one shared vanishing point, so neighbouring panels' edges meet exactly */}
          <div role="tablist" aria-label="Career chapters" className="grid gap-3 md:grid-cols-4 md:gap-0" style={{ perspective: 1400 } as CSSProperties}>
            {CHAPTERS.map((ch, i) => (
              // remount when folding switches on, so the transforms pick it up
              <Panel key={`${ch.id}-${folding}`} ch={ch} i={i} n={CHAPTERS.length} theta={theta} folding={folding} selected={sel === i} onSelect={() => setSel(i)} onKey={onKey} />
            ))}
          </div>
        </div>

        <div className="mt-8">
          <AnimatePresence mode="wait" initial={false}>
            <Detail key={CHAPTERS[sel].id} ch={CHAPTERS[sel]} />
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}
