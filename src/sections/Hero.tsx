import { motion, useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";
import { hero, links, person, proofPoints } from "../data/portfolioData";
import { roughArrow } from "../lib/sketch";
import { paperVars, type Hue } from "../lib/palette";
import { DrawPath } from "../components/ink";
import { ArrowIcon, GitHubIcon, LinkedInIcon } from "../components/icons";
import { Tilt } from "../components/origami/Paper";
import { CreasePattern, Floater, Shards } from "../components/origami/Scenery";
// Small wrapper (poster + trail). three.js itself is dynamically imported inside it after idle.
import PaperPlane from "../components/plane/PaperPlane";

/** "not bolted on." — the one handwritten note on the screen, tucked under the gradient words. */
function MarginNote() {
  const reduce = useReducedMotion();
  const arrow = roughArrow(46, 34, 14, 4, 0.3, 21, 8);
  return (
    <motion.span
      aria-hidden
      className="hand pointer-events-none absolute right-[-0.1em] top-[100%] mt-[0.05em] block whitespace-nowrap pl-12 text-[19px] leading-none tracking-normal text-saffron md:text-[25px]"
      initial={{ opacity: 0, rotate: -5 }}
      animate={{ opacity: 1, rotate: -5 }}
      transition={{ delay: reduce ? 0 : 1.4, duration: 0.4 }}
    >
      <svg viewBox="0 0 56 40" className="absolute left-0 top-[-22px] h-[40px] w-[56px] overflow-visible text-saffron">
        <g stroke="currentColor">
          <DrawPath d={arrow.shaft} delay={reduce ? 0 : 1.5} duration={0.5} strokeWidth={2} />
          <DrawPath d={arrow.head} delay={reduce ? 0 : 1.9} duration={0.2} strokeWidth={2} />
        </g>
      </svg>
      {hero.marginNote}
    </motion.span>
  );
}

const TILE_HUES: Hue[] = ["saffron", "coral", "magenta", "violet", "azure", "jade"];

/** Six proof points, each on its own sheet, folding down one after another (pure CSS: paints before JS). */
function ProofTiles() {
  return (
    <ul aria-label="Proof points" className="m-0 mt-14 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:mt-8 lg:grid-cols-6 lg:gap-4">
      {proofPoints.map((p, i) => (
        <li key={p.value} className="unfold" style={{ animationDelay: `${500 + i * 110}ms` }}>
          <Tilt className="h-full" max={9}>
            <div className="relative h-full">
              <div aria-hidden className="absolute inset-x-3 -bottom-2 top-6 rounded-2xl bg-black/50 blur-xl" />
              <div
                className="paper sheen dogear-cut grain relative flex h-full flex-col rounded-2xl px-4 pb-4 pt-5 text-ink"
                style={{ ...paperVars(TILE_HUES[i]), "--ear": "22px" } as CSSProperties}
              >
                <p className="m-0 flex h-full flex-col">
                  <span className="block whitespace-nowrap font-display text-[34px] font-[650] leading-none tracking-[-0.035em] md:text-[38px]">
                    {p.value}
                  </span>
                  <span className="sr-only"> {p.label}</span>
                  <span aria-hidden className="mt-2 block text-[13.5px] font-medium leading-snug text-ink/80">
                    {p.short}
                  </span>
                  <span aria-hidden className="mt-auto pt-3">
                    <span className="chip bg-white/45 text-[10px] text-ink/80">{p.tag}</span>
                  </span>
                </p>
              </div>
            </div>
          </Tilt>
        </li>
      ))}
    </ul>
  );
}

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="stage-night relative isolate overflow-hidden pb-20 pt-24 md:pb-24 md:pt-28">
      {/* scenery: crease plan, far shards (soft), near shards (sharp), a crane drifting by */}
      <CreasePattern className="pointer-events-none absolute -left-24 top-10 w-[680px] -rotate-12 text-cream opacity-[0.07]" />
      <Shards seed={3} count={9} hues={["violet", "azure", "magenta"]} size={[90, 220]} blur={10} opacity={0.32} scroll={40} depth={-12} />
      <Shards
        seed={11}
        count={8}
        hues={["coral", "saffron", "magenta", "violet", "jade"]}
        size={[22, 64]}
        scroll={140}
        depth={26}
        opacity={0.9}
        avoid={[0, 120, 1000, 760]}
      />
      <Floater name="crane" hues={["saffron", "coral"]} className="left-[44%] top-[13%] hidden md:block" size={58} depth={34} scroll={160} rotate={-8} />
      <Floater name="plane" hues={["jade", "azure"]} className="left-[6%] top-[86%] hidden lg:block" size={44} depth={-22} scroll={90} rotate={10} dur={12} delay={3} />

      <div className="page relative">
        <div className="grid items-center gap-y-6 md:grid-cols-12 md:gap-x-6">
          <div className="relative z-10 md:col-span-7">
            <p
              className="rise inline-flex items-center gap-2.5 rounded-full bg-cream/[0.07] px-3.5 py-1.5 text-[13.5px] font-medium text-cream ring-1 ring-cream/15"
              style={{ animationDelay: "40ms" }}
            >
              <span className="live-dot" aria-hidden />
              {person.openTo}
            </p>
            <p className="rise label mt-6 text-cream-muted" style={{ animationDelay: "90ms" }}>
              {person.eyebrow}
            </p>

            <h1
              id="hero-title"
              className="rise mt-4 text-[clamp(40px,5.7vw,86px)] font-[600] leading-[1.02] tracking-[-0.035em] text-cream"
              style={{ animationDelay: "140ms" }}
            >
              {hero.headlineStart}{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span className="ink-sunrise">{hero.headlineCircled}</span>.
                <MarginNote />
              </span>
            </h1>

            <p
              className="rise mt-11 max-w-[50ch] text-[18px] leading-relaxed text-cream-muted md:text-[19.5px]"
              style={{ animationDelay: "240ms" }}
            >
              {hero.sub}
            </p>

            <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "320ms" }}>
              <a href="#ai" className="btn-primary">
                See the work <ArrowIcon dir="down" />
              </a>
              <a href={links.resume} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">
                Résumé (PDF) <ArrowIcon />
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="grid h-[46px] w-[46px] place-items-center rounded-full text-cream ring-1 ring-cream/25 transition-colors hover:bg-cream/10"
              >
                <LinkedInIcon />
              </a>
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="grid h-[46px] w-[46px] place-items-center rounded-full text-cream ring-1 ring-cream/25 transition-colors hover:bg-cream/10"
              >
                <GitHubIcon />
              </a>
            </div>
          </div>

          <div className="relative mt-4 h-[300px] sm:h-[420px] md:col-span-5 md:mt-0 md:h-[560px]">
            {/* a pool of light for the plane, so its shadow has somewhere to land */}
            <div
              aria-hidden
              className="absolute inset-[8%] rounded-full opacity-80"
              style={{ background: "radial-gradient(closest-side, rgba(160,123,255,.38), rgba(91,140,255,.12) 55%, transparent)" }}
            />
            <div className="absolute -inset-x-5 -bottom-2 -top-4 md:-left-10 md:-right-[max(32px,calc((100vw-1240px)/2))]">
              <PaperPlane />
            </div>
            <p className="label absolute -bottom-6 right-0 text-[10.5px] normal-case tracking-[0.04em] text-cream-faint md:-bottom-2">
              an agent spec, folded for flight · click it
            </p>
          </div>
        </div>

        <ProofTiles />
      </div>
    </section>
  );
}
