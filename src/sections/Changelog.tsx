import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { changelogIntro, revisions } from "../data/portfolioData";
import type { Revision } from "../types/portfolio";
import { EASE, ProjectChips, Reveal, SectionHeader, Strike, TickBox } from "../components/ink";

/** One fix: the old behaviour gets a pen stroke through it, then the fix is written in and ticked. */
function Entry({ r, i }: { r: Revision; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  return (
    <li
      ref={ref}
      className="grid gap-3 border-t border-dashed border-ink/20 py-6 first:border-t-0 first:pt-2 md:grid-cols-[200px_1fr] md:gap-8"
    >
      <div>
        <ProjectChips tags={[r.project]} />
        <p className="m-0 mt-2 font-mono text-[12px] uppercase leading-snug tracking-[0.08em] text-ink-muted">{r.area}</p>
      </div>
      <div className="space-y-2">
        <p className="m-0 flex gap-3 text-[16.5px] leading-relaxed text-ink-muted">
          <span aria-hidden className="w-6 shrink-0 text-center font-mono text-[15px] text-vermilion">
            −
          </span>
          <span>
            <span className="sr-only">Before: </span>
            <Strike on={inView} delay={reduce ? 0 : 150}>
              {r.before}
            </Strike>
          </span>
        </p>
        <motion.p
          className="m-0 flex gap-3 text-[16.5px] leading-relaxed text-ink"
          initial={{ opacity: 0, x: reduce ? 0 : -6 }}
          animate={inView ? { opacity: 1, x: 0 } : undefined}
          transition={{ delay: reduce ? 0 : 0.8, duration: 0.45, ease: EASE }}
        >
          <TickBox seed={300 + i} delay={1.1} className="-ml-0.5 -mt-0.5 h-6 w-6" />
          <span>
            <span className="sr-only">After: </span>
            {r.after}
          </span>
        </motion.p>
      </div>
    </li>
  );
}

export default function Changelog() {
  return (
    <section id="changelog" aria-labelledby="changelog-title" className="relative scroll-mt-16 py-14 md:py-20">
      <div className="page">
        <SectionHeader id="changelog-title" index="04" label="Changelog" title={changelogIntro.title}>
          {changelogIntro.body}
        </SectionHeader>

        <Reveal>
          <div className="sheet px-5 pb-4 pt-6 sm:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-dashed border-ink/25 pb-3">
              <p className="label m-0 text-[11.5px]">CHANGELOG.md · fixes I chose to make</p>
              <p className="hand m-0 -rotate-2 text-[19px]">found it → fixed it → tested it</p>
            </div>
            <ol className="m-0 mt-4 list-none p-0">
              {revisions.map((r, i) => (
                <Entry key={r.area} r={r} i={i} />
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
