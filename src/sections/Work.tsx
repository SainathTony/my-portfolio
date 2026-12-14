import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import { useRef, useState, type CSSProperties } from "react";
import { alsoBuilt, caseStudies } from "../data/portfolioData";
import type { CaseStudy } from "../types/portfolio";
import { paperVars, type Hue } from "../lib/palette";
import { usePointerDepth } from "../lib/motion";
import { Reveal, Stamp } from "../components/ink";
import { ArrowIcon } from "../components/icons";
import { Origami, type FigureName } from "../components/origami/Figure";
import { FoldDialog } from "../components/origami/Paper";
import { Section, SectionHead } from "../components/origami/Section";

const LOOK: Record<string, { hue: Hue; figure: FigureName; hues: Hue[] }> = {
  fastgig: { hue: "saffron", figure: "crane", hues: ["coral", "magenta"] },
  mumr: { hue: "jade", figure: "house", hues: ["azure", "saffron"] },
  rankek: { hue: "violet", figure: "star", hues: ["saffron", "coral"] },
  "canva-nova": { hue: "magenta", figure: "pinwheel", hues: ["saffron", "jade", "azure", "violet"] },
  "bmad-jira-sync": { hue: "azure", figure: "cube", hues: ["saffron", "coral"] },
};

/** The full case study, unfolded in a dialog: problem → built → outcome. */
function Story({ c, open, onClose }: { c: CaseStudy; open: boolean; onClose: () => void }) {
  const look = LOOK[c.id];
  const rows: [string, string][] = [
    ["Problem", c.problem],
    ["What I built", c.built],
    ["Outcome", c.outcome],
  ];
  return (
    <FoldDialog open={open} onClose={onClose} labelledBy={`story-${c.id}`} hue={look.hue}>
      <div className="px-6 pb-8 pt-7 sm:px-10 sm:pb-10">
        <p className="label pr-12 text-[11px] text-ink-muted">{c.context}</p>
        <h3 id={`story-${c.id}`} className="mt-2 text-[clamp(32px,4vw,46px)] font-[650] leading-none tracking-[-0.03em]">
          {c.title}
        </h3>
        <dl className="m-0 mt-7 space-y-5">
          {rows.map(([k, v], i) => (
            <div key={k} className="grid gap-1.5 sm:grid-cols-[130px_1fr] sm:gap-6">
              <dt className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-muted">
                <span className="paper-flat inline-block h-3 w-3 rotate-45 rounded-[2px]" style={paperVars(look.hues[i % look.hues.length])} />
                {k}
              </dt>
              <dd className={`m-0 text-[16.5px] leading-relaxed ${i === 2 ? "font-medium text-ink" : "text-ink/85"}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="m-0 mt-7 flex flex-wrap gap-1.5">
          {c.stack.map((s) => (
            <span key={s} className="chip bg-ink/[0.06] text-ink-muted ring-1 ring-ink/10">
              {s}
            </span>
          ))}
        </p>
        {c.links && (
          <p className="m-0 mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {c.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link-under inline-flex items-center gap-1 font-mono text-[13px]">
                {l.label} <ArrowIcon className="h-3.5 w-3.5" />
              </a>
            ))}
          </p>
        )}
      </div>
    </FoldDialog>
  );
}

/** The big figure on each sheet: assembles when seen, then hovers with the cursor. */
function Figure({ c }: { c: CaseStudy }) {
  const look = LOOK[c.id];
  const ref = useRef<HTMLDivElement>(null);
  usePointerDepth(ref, 18);
  return (
    <div className="relative grid place-items-center">
      <div aria-hidden className="absolute inset-[6%] rounded-full bg-white/30 blur-3xl" />
      <div ref={ref} className="relative w-[min(62%,250px)] md:w-[min(78%,330px)]">
        <div className="drift" style={{ "--dur": "8s", "--r1": "4deg", "--dy": "-12px" } as CSSProperties}>
          {/* the pinwheel turns, slowly */}
          <div className={look.figure === "pinwheel" ? "spin-slow" : undefined} style={{ "--dur": "30s" } as CSSProperties}>
            <Origami name={look.figure} hues={look.hues} assemble shadow={look.figure !== "pinwheel"} className="h-auto w-full drop-shadow-[0_26px_30px_rgba(23,21,46,.32)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Sheet({
  c,
  i,
  n,
  progress,
}: {
  c: CaseStudy;
  i: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const look = LOOK[c.id];
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  // as later sheets land on top, this one sinks back a little and dims
  const scale = useTransform(progress, [i / n, 1], [1, reduce ? 1 : 1 - (n - 1 - i) * 0.045]);
  const dim = useTransform(progress, [i / n, (i + 1) / n], [0, i === n - 1 ? 0 : 0.18]);

  return (
    <div className="sticky" style={{ top: `calc(92px + ${i * 22}px)` }}>
      <motion.article
        aria-labelledby={`case-${c.id}`}
        className="paper grain relative grid origin-top overflow-hidden rounded-[30px] p-6 text-ink shadow-lifted sm:p-9 md:min-h-[min(560px,calc(100svh-150px))] md:grid-cols-[1.15fr_1fr] md:gap-8 md:p-12"
        style={{ ...paperVars(look.hue), ["--crease" as string]: "118deg", scale } as MotionStyle}
      >
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-[30px] bg-night-900" style={{ opacity: dim }} />

        <div className="relative z-[1] flex flex-col">
          <div className="flex flex-wrap items-center gap-3">
            <span className="chip bg-ink text-cream">
              {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <span className="label text-[11px] text-ink/70">{c.context}</span>
          </div>
          <h3 id={`case-${c.id}`} className="mt-5 text-[clamp(44px,6.4vw,92px)] font-[650] leading-[0.92] tracking-[-0.04em]">
            {c.title}
          </h3>
          <p className="mt-4 max-w-[30ch] text-[18px] font-medium leading-snug text-ink/80 md:text-[20px]">{c.tagline}</p>
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-2 p-0">
            {c.headline.map((h) => (
              <li key={h} className="rounded-full bg-white/55 px-3.5 py-1.5 text-[14px] font-semibold text-ink shadow-[0_1px_0_rgba(255,255,255,.6)_inset] ring-1 ring-ink/10">
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3 md:mt-auto md:pt-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-cream transition-transform duration-200 hover:-translate-y-0.5"
            >
              Unfold the story
              <span aria-hidden className="text-[13px]">
                ▾
              </span>
            </button>
            {c.links?.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full px-4 font-mono text-[13px] ring-1 ring-ink/25 transition-colors hover:bg-white/40"
              >
                {l.label} <ArrowIcon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="relative z-[1] order-first mb-4 md:order-none md:mb-0">
          <div className="absolute right-0 top-0 z-[2] flex flex-col items-end gap-1.5">
            <Stamp text={c.stamp} size="sm" rotate={-7} press color="#17152E" />
            {c.stamp2 && <Stamp text={c.stamp2} size="sm" rotate={5} press delay={0.5} color="#17152E" />}
          </div>
          <Figure c={c} />
        </div>
      </motion.article>
      <Story c={c} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export default function Work() {
  const stack = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stack, offset: ["start start", "end end"] });
  const n = caseStudies.length;

  return (
    <Section id="work" stage="day" labelledBy="work-title" className="pb-24 pt-8 md:pb-32">
      <div className="page relative">
        <SectionHead
          id="work-title"
          index="03"
          label="Work"
          title={
            <>
              Things I've <span className="ink-lagoon">shipped</span>.
            </>
          }
          lede="Five sheets from the stack. Unfold any of them for the full story: the problem, what I built, what changed."
          hue="coral"
        />

        <div ref={stack} className="relative space-y-[22vh] pb-[6vh]">
          {caseStudies.map((c, i) => (
            <Sheet key={c.id} c={c} i={i} n={n} progress={scrollYProgress} />
          ))}
        </div>

        <Reveal className="mt-20">
          <p className="label text-[11px] text-ink-muted">Also built</p>
          <ul className="m-0 mt-4 grid list-none gap-4 p-0 md:grid-cols-2">
            {alsoBuilt.map((a, i) => (
              <li key={a.title} className="paper-flat relative rounded-2xl p-5 text-ink shadow-paper" style={paperVars(i ? "sky" : "leaf")}>
                <p className="m-0 font-display text-[21px] font-[620] tracking-[-0.01em]">{a.title}</p>
                <p className="m-0 mt-1 text-[15.5px] leading-relaxed text-ink/80">{a.note}</p>
                {a.link && (
                  <a href={a.link.href} target="_blank" rel="noopener noreferrer" className="link-under mt-2 inline-flex items-center gap-1 font-mono text-[12.5px]">
                    {a.link.label} <ArrowIcon className="h-3.5 w-3.5" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
