import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import { contact, links, person, tldr } from "../data/portfolioData";
import { PAPER } from "../lib/palette";
import { EASE, HandUnderline, Reveal, Stamp } from "../components/ink";
import { ArrowIcon, GitHubIcon, LinkedInIcon } from "../components/icons";
import { Section, SectionHead } from "../components/origami/Section";
import { CreasePattern, Floater, Shards } from "../components/origami/Scenery";

/** An origami envelope whose flap swings open (CSS 3D) and lets the letter rise. Back → flap → letter → pocket. */
function Envelope() {
  const ref = useRef<HTMLDivElement>(null);
  const open = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [flapBehind, setFlapBehind] = useState(false);
  const W = 340;
  const BODY = 200;
  const FLAP = Math.round(BODY * 0.48);

  return (
    <div ref={ref} className="relative mx-auto w-[300px] sm:w-[340px]" style={{ height: BODY + FLAP, perspective: 1000 }} aria-hidden>
      {/* back panel */}
      <div
        className="absolute inset-x-0 bottom-0 rounded-[10px] shadow-glow"
        style={{ height: BODY, zIndex: 1, background: `linear-gradient(160deg, ${PAPER.violet.base}, ${PAPER.violet.deep})` }}
      />
      {/* flap, hinged on the top edge of the body */}
      <motion.div
        className="absolute inset-x-0"
        style={{ top: FLAP, height: FLAP, transformOrigin: "50% 0%", zIndex: flapBehind ? 2 : 5 }}
        initial={{ rotateX: 0 }}
        animate={{ rotateX: open ? 180 : 0 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
        onAnimationComplete={() => open && setFlapBehind(true)}
      >
        <svg viewBox={`0 0 ${W} ${FLAP}`} preserveAspectRatio="none" className="block h-full w-full">
          <defs>
            <linearGradient id="flap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={PAPER.coral.light} />
              <stop offset="1" stopColor={PAPER.magenta.deep} />
            </linearGradient>
          </defs>
          <path d={`M0 0 L${W} 0 L${W / 2} ${FLAP} Z`} fill="url(#flap)" />
          <path d={`M${W / 2} 0 L${W / 2} ${FLAP} L${W} 0 Z`} fill="rgba(0,0,0,.1)" />
        </svg>
      </motion.div>
      {/* the letter */}
      <motion.div
        className="absolute inset-x-9 rounded-[6px] bg-[#FFFAF2] px-4 pt-3 shadow-paper"
        style={{ zIndex: 3, bottom: 12, height: BODY - 30 }}
        initial={{ y: 0 }}
        animate={{ y: open ? (reduce ? -36 : -52) : 0 }}
        transition={{ duration: reduce ? 0 : 0.6, ease: EASE, delay: reduce ? 0 : 0.55 }}
      >
        <p className="hand m-0 text-[18px] text-ink">Hi Sainath,</p>
        <p className="hand m-0 mt-0.5 text-[15px] text-ink-muted">we're building agents that need to work in production…</p>
      </motion.div>
      {/* front pocket */}
      <div
        className="absolute inset-x-0 bottom-0 overflow-hidden rounded-[10px]"
        style={{ height: BODY, clipPath: "polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)", zIndex: 4 }}
      >
        <div className="absolute inset-0" style={{ background: `linear-gradient(200deg, ${PAPER.saffron.base}, ${PAPER.coral.base} 60%, ${PAPER.magenta.base})` }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom right, transparent 49.6%, rgba(255,255,255,.35) 50%, transparent 50.6%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom left, transparent 49.6%, rgba(0,0,0,.12) 50%, rgba(0,0,0,.06) 100%)" }} />
      </div>
      <Stamp text="OPEN TO WORK" rotate={-9} color="#17152E" className="absolute bottom-6 right-4 z-[6]" />
    </div>
  );
}

/** The hero's plane, posted: a tiny folded plane leaves the button when the email is copied. */
function PostedPlane() {
  return (
    <motion.svg
      aria-hidden
      viewBox="-8 -6 16 12"
      className="pointer-events-none absolute left-1/2 top-0 h-5 w-7 overflow-visible"
      initial={{ x: -12, y: 0, rotate: -20, opacity: 0 }}
      animate={{ x: [-12, 30, 120, 260], y: [0, -26, -70, -150], rotate: [-20, -28, -32, -36], opacity: [0, 1, 1, 0] }}
      transition={{ duration: 1.3, ease: [0.3, 0, 0.6, 1], times: [0, 0.2, 0.55, 1] }}
    >
      <polygon points="8,0 -6,-5 -3,0" fill={PAPER.saffron.light} />
      <polygon points="8,0 -3,0 -6,5" fill={PAPER.coral.deep} />
    </motion.svg>
  );
}

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const [count, setCount] = useState(0);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCount((n) => n + 1);
      window.setTimeout(() => setCopied(false), 2200);
      return true;
    } catch {
      return false;
    }
  };
  return { copied, count, copy };
}

function CopyEmail() {
  const reduce = useReducedMotion();
  const { copied, count, copy } = useCopy(person.email);
  return (
    <span className="relative inline-flex items-center">
      {!reduce && count > 0 && <PostedPlane key={count} />}
      <button
        type="button"
        onClick={async () => {
          if (!(await copy())) window.location.href = `mailto:${person.email}`;
        }}
        className="btn-ghost-light min-h-[42px] px-4 text-[14px]"
        aria-live="polite"
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
    </span>
  );
}

const SUMMARY = [
  `${person.name} — Senior full-stack engineer, applied AI.`,
  ...tldr.slice(1).map(([k, v]) => `${k}: ${v}.`),
  `${person.email} · https://sainathtony.github.io/my-portfolio/`,
].join("\n");

function CopySummary() {
  const { copied, copy } = useCopy(SUMMARY);
  return (
    <button type="button" onClick={() => void copy()} className="link-under font-mono text-[12.5px] uppercase tracking-[0.08em] text-cream-muted hover:text-cream" aria-live="polite">
      {copied ? "Summary copied ✓" : "Copy a 30-second summary"}
    </button>
  );
}

export default function Contact() {
  return (
    <Section id="contact" stage="sunset" edge labelledBy="contact-title" className="pb-20 pt-20 md:pb-28 md:pt-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <CreasePattern className="absolute -right-28 top-6 w-[620px] rotate-12 text-cream opacity-[0.06]" />
      </div>
      <Shards seed={81} count={8} hues={["magenta", "violet", "coral"]} size={[80, 200]} blur={12} opacity={0.3} scroll={50} depth={-10} />
      <Shards seed={87} count={7} hues={["saffron", "coral", "jade"]} size={[16, 40]} scroll={130} depth={22} opacity={0.85} avoid={[0, 100, 1000, 900]} />
      <Floater name="crane" hues={["saffron", "coral"]} className="right-[38%] top-[10%] hidden lg:block" size={50} depth={28} scroll={140} rotate={-6} />
      <Floater name="plane" hues={["jade", "azure"]} className="right-[6%] bottom-[12%] hidden md:block" size={40} depth={-18} scroll={80} rotate={-14} dur={12} />

      <div className="page relative grid items-center gap-16 lg:grid-cols-[1.45fr_1fr]">
        <div>
          <SectionHead
            id="contact-title"
            index="08"
            label="Contact"
            tone="dark"
            hue="azure"
            className="!mb-6"
            title={
              <>
                {contact.title} <em className="ink-sunrise pr-1 font-[500]">{contact.titleEnd}</em>
              </>
            }
          />
          <Reveal>
            <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-2 text-[18px] text-cream-muted md:text-[19px]">
              {contact.body}
              <span className="inline-flex items-center gap-2 rounded-full bg-cream/[0.07] px-3 py-1 text-[14px] font-medium text-cream ring-1 ring-cream/15">
                <span className="live-dot" aria-hidden />
                {person.openTo}
              </span>
            </p>
          </Reveal>

          <Reveal delay={0.08} className="mt-9">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={`mailto:${person.email}`} className="group relative break-all font-display text-[clamp(24px,3.2vw,40px)] font-[560] tracking-[-0.015em] text-cream">
                {person.email}
                <HandUnderline seed={12} color={PAPER.saffron.base} className="absolute -bottom-2 left-0 h-[10px] w-full" />
              </a>
              <CopyEmail />
            </div>

            <ul className="m-0 mt-10 flex list-none flex-wrap gap-3 p-0">
              <li>
                <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">
                  <LinkedInIcon className="h-4 w-4" /> LinkedIn
                </a>
              </li>
              <li>
                <a href={links.github} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">
                  <GitHubIcon className="h-4 w-4" /> GitHub
                </a>
              </li>
              <li>
                <a href={links.resume} target="_blank" rel="noopener noreferrer" className="btn-primary min-h-[46px] px-5 text-[15px]">
                  Résumé (PDF) <ArrowIcon />
                </a>
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <CopySummary />
              <span className="font-mono text-[12px] text-cream-faint">{person.location}</span>
            </div>
          </Reveal>
        </div>

        <div className="mt-4 lg:mt-0">
          <Envelope />
        </div>
      </div>
    </Section>
  );
}
