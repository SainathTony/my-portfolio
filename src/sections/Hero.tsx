import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { hero, links, person, proofPoints, tldr } from "../data/portfolioData";
import { roughArrow } from "../lib/sketch";
import { DrawPath, HandCircle, HandUnderline, Highlight, Stamp, Tape } from "../components/ink";
// Small wrapper (SVG poster + trail). three.js itself is dynamically imported inside it after idle.
import PaperPlane from "../components/plane/PaperPlane";

/** "not demos." — tucked under the right end of the marker circle, arrow pointing up at it. */
function MarginNote() {
  const reduce = useReducedMotion();
  const arrow = roughArrow(46, 34, 14, 4, 0.3, 21, 8);
  return (
    <motion.span
      aria-hidden
      className="hand pointer-events-none absolute right-[-0.2em] top-[100%] mt-[0.12em] block whitespace-nowrap pl-12 text-[18px] leading-none tracking-normal md:text-[24px]"
      initial={{ opacity: 0, rotate: -5 }}
      animate={{ opacity: 1, rotate: -5 }}
      transition={{ delay: reduce ? 0 : 1.9, duration: 0.4 }}
    >
      <svg
        viewBox="0 0 56 40"
        className="absolute left-0 top-[-22px] h-[40px] w-[56px] overflow-visible text-fountain"
      >
        <DrawPath d={arrow.shaft} delay={reduce ? 0 : 2} duration={0.5} />
        <DrawPath d={arrow.head} delay={reduce ? 0 : 2.4} duration={0.2} />
      </svg>
      {hero.marginNote}
    </motion.span>
  );
}

/** Zigzag top & bottom edges, like a till receipt torn off the roll. */
function receiptClip(teeth = 90, depth = 7) {
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= teeth; i++) {
    const x = ((i / teeth) * 100).toFixed(3);
    top.push(`${x}% ${i % 2 ? depth : 0}px`);
    bottom.unshift(`${x}% calc(100% - ${i % 2 ? depth : 0}px)`);
  }
  return `polygon(${[...top, ...bottom].join(", ")})`;
}
const RECEIPT_CLIP = receiptClip();

function ProofStrip() {
  return (
    // overflow-hidden is the printer slot: the receipt feeds out from under the top edge.
    // The padding leaves room for its drop shadow.
    <div className="relative -mx-3 mt-8 overflow-hidden px-3 pb-6 md:col-span-12 md:mt-4">
      <div
        className="print"
        style={{ filter: "drop-shadow(0 6px 7px rgba(74,58,34,.16))", animationDelay: "450ms" }}
      >
        <div
          className="bg-paper-raised px-5 pb-7 pt-6 sm:px-7"
          style={{ clipPath: RECEIPT_CLIP, backgroundImage: "var(--grain)" }}
        >
          <p className="flex justify-between border-b border-dashed border-ink/25 pb-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            <span>Receipt No. 0006 · HYD</span>
            <span aria-hidden>items: {proofPoints.length}</span>
          </p>
          <dl className="mt-2 grid grid-cols-2 md:grid-cols-3">
            {proofPoints.map((p, i) => (
              <div
                key={p.value}
                className={[
                  "border-dashed border-ink/25 py-4 pr-4",
                  i % 2 ? "border-l pl-4" : "pl-0",
                  i >= 2 ? "border-t" : "",
                  i % 3 ? "md:border-l md:pl-6" : "md:border-l-0 md:pl-0",
                  i >= 3 ? "md:border-t" : "md:border-t-0",
                ].join(" ")}
              >
                <dt className="sr-only">{p.label}</dt>
                <dd className="m-0">
                  <span className="block whitespace-nowrap font-display text-[32px] font-[560] leading-none tracking-[-0.02em] md:text-[44px]">
                    <Highlight delay={1350 + i * 130}>{p.value}</Highlight>
                  </span>
                  <span className="mt-2 block max-w-[30ch] text-[14.5px] leading-snug text-ink-muted">{p.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 flex justify-between border-t border-dashed border-ink/25 pt-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            <span>every figure traceable</span>
            <span aria-hidden>thank you · come again</span>
          </p>
        </div>
      </div>
    </div>
  );
}

const SUMMARY = [
  `${person.name} — Senior full-stack engineer, applied AI.`,
  ...tldr.slice(1).map(([k, v]) => `${k}: ${v}.`),
  `${person.email} · https://sainathtony.github.io/my-portfolio/`,
].join("\n");

function CopySummary() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUMMARY);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button type="button" onClick={copy} className="btn-paper justify-center" aria-live="polite">
      {copied ? "Copied ✓" : "Copy summary"}
    </button>
  );
}

/** "The 30-second version": the facts a recruiter screens for, on one index card. */
function TldrCard() {
  return (
    <div className="rise relative mt-6 md:col-span-12 md:mt-2" style={{ animationDelay: "650ms" }}>
      <article aria-labelledby="tldr-title" className="index-card mx-auto max-w-[940px] md:translate-x-3">
        <Tape className="-top-3 left-10" rotate={-5} width={86} />
        <header className="relative flex h-[77px] items-end justify-between gap-4 px-6 pb-2.5 sm:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">For recruiters · TL;DR</p>
            <h2 id="tldr-title" className="mt-0.5 text-[26px] font-[560] leading-[1.1] tracking-[-0.015em]">
              The 30-second version
            </h2>
          </div>
          <Stamp text="OPEN TO REMOTE" size="sm" rotate={-6} press delay={1.6} className="mb-2 hidden shrink-0 sm:block" />
        </header>
        <div className="grid gap-x-10 px-6 pb-[30px] sm:px-8 md:grid-cols-[1fr_190px]">
          <dl className="m-0">
            {tldr.map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 sm:grid-cols-[104px_1fr]">
                <dt className="font-mono text-[11px] uppercase leading-[30px] tracking-[0.08em] text-ink-faint">{k}</dt>
                <dd className={`m-0 text-[16px] leading-[30px] ${k === "Open to" ? "font-medium text-ink" : "text-ink"}`}>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-[30px] flex flex-col gap-2.5 md:mt-[6px]">
            <a href={links.resume} target="_blank" rel="noopener noreferrer" className="btn-ink justify-center">
              Résumé (PDF) <span aria-hidden>↗</span>
            </a>
            <a href={`mailto:${person.email}`} className="btn-paper justify-center">
              Email me
            </a>
            <CopySummary />
          </div>
        </div>
      </article>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-x-clip pb-14 pt-24 md:pb-16 md:pt-28">
      <div
        aria-hidden
        className="paper-dots absolute inset-0 -z-0"
        style={{
          maskImage: "linear-gradient(to bottom, #000 55%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 55%, transparent 100%)",
        }}
      />

      <div className="page relative">
        <div className="grid items-center gap-y-6 md:grid-cols-12 md:gap-x-6">
          <div className="relative z-10 md:col-span-7">
            <p className="rise label" style={{ animationDelay: "50ms" }}>
              {person.eyebrow}
            </p>

            <h1
              id="hero-title"
              className="rise mt-5 text-[clamp(38px,5.3vw,76px)] font-[560] leading-[1.04] tracking-[-0.025em]"
              style={{ animationDelay: "120ms" }}
            >
              {hero.headlineStart}{" "}
              <span className="relative inline-block whitespace-nowrap">
                <HandCircle seed={9} delay={1.1} padX={0.3} padTop={-0.12} padBottom={0.11} strokeWidth={3} className="pt-[0.06em]">
                  {hero.headlineCircled}
                </HandCircle>
                .
                <MarginNote />
              </span>
            </h1>

            <p
              className="rise mt-11 max-w-[54ch] text-[18px] leading-relaxed text-ink-muted md:mt-12 md:text-[19.5px]"
              style={{ animationDelay: "220ms" }}
            >
              {hero.sub}
            </p>

            <div className="rise mt-8 flex flex-wrap items-center gap-x-7 gap-y-4" style={{ animationDelay: "300ms" }}>
              <a href="#ai" className="btn-ink">
                See the AI work <span aria-hidden>↓</span>
              </a>
              <a
                href={links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex min-h-[44px] items-center text-[16px] font-medium text-ink"
              >
                Résumé (PDF) <span aria-hidden className="ml-1.5">↗</span>
                <HandUnderline
                  seed={8}
                  className="absolute -bottom-0.5 left-0 h-[9px] w-full text-vermilion transition-transform duration-200 group-hover:translate-y-0.5"
                />
              </a>
              <span className="flex items-center gap-4 font-mono text-[12.5px] uppercase tracking-[0.08em]">
                <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="link-ink inline-flex min-h-[44px] items-center">
                  LinkedIn ↗
                </a>
                <a href={links.github} target="_blank" rel="noopener noreferrer" className="link-ink inline-flex min-h-[44px] items-center">
                  GitHub ↗
                </a>
              </span>
            </div>
          </div>

          {/* on phones the receipts come before the plane, so the evidence is on the first screen */}
          <div className="relative order-last mt-2 h-[250px] sm:h-[380px] md:order-none md:col-span-5 md:mt-0 md:h-[540px]">
            {/* the canvas bleeds past the column so wings and shadow never hit an edge */}
            <div className="absolute -inset-x-5 -bottom-2 -top-4 md:-left-10 md:-right-[max(32px,calc((100vw-1200px)/2))]">
              <PaperPlane />
            </div>
            <p className="label absolute -bottom-5 right-0 text-[11px] normal-case tracking-[0.04em] text-ink-faint md:-bottom-3">
              fig. 1 — an agent spec, folded for flight (click it)
            </p>
          </div>

          <ProofStrip />
          <TldrCard />
        </div>
      </div>
    </section>
  );
}
