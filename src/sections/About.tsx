import { motion, useReducedMotion, type MotionStyle } from "framer-motion";
import { useRef } from "react";
import { about } from "../data/portfolioData";
import { PAPER, paperVars, type Hue } from "../lib/palette";
import { usePointerDepth } from "../lib/motion";
import { EASE, Reveal } from "../components/ink";
import { Tilt } from "../components/origami/Paper";
import { Section, SectionHead } from "../components/origami/Section";
import { Floater } from "../components/origami/Scenery";
// 640px web copy of src/assets/images/My_pic.png, served from public/ at a stable,
// descriptive URL so image search and the Person schema can reference it.
const PORTRAIT = `${import.meta.env.BASE_URL}sainath-bottupally.jpg`;

/** Photo corners, folded from paper: one per corner, each a different colour. */
function Corner({ hue, className }: { hue: Hue; className: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`absolute h-9 w-9 ${className}`} aria-hidden>
      <defs>
        <linearGradient id={`corner-${hue}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={PAPER[hue].light} />
          <stop offset="1" stopColor={PAPER[hue].deep} />
        </linearGradient>
      </defs>
      <polygon points="0,0 40,0 0,40" fill={`url(#corner-${hue})`} />
      <polygon points="0,40 40,0 22,22" fill="rgba(0,0,0,.12)" />
    </svg>
  );
}

function Portrait() {
  const back = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  usePointerDepth(back, -16);
  usePointerDepth(mid, 10);
  return (
    <Reveal className="relative mx-auto w-[260px] sm:w-[300px] md:mx-0 md:mt-10 md:w-[330px]">
      {/* sheets behind, at different depths */}
      <div ref={back} aria-hidden className="absolute inset-0">
        <div className="paper absolute inset-0 -rotate-[9deg] rounded-[22px] shadow-paper" style={paperVars("violet")} />
      </div>
      <div ref={mid} aria-hidden className="absolute inset-0">
        <div className="paper absolute inset-0 rotate-[6deg] rounded-[22px] shadow-paper" style={paperVars("saffron")} />
      </div>
      <Tilt max={6}>
        <figure className="relative m-0 rounded-[18px] bg-white p-3 pb-12 shadow-lifted">
          <div className="relative overflow-hidden rounded-[10px]">
            <img
              src={PORTRAIT}
              alt="Sainath Bottupally, senior full-stack engineer, in Hyderabad"
              width={640}
              height={640}
              loading="lazy"
              className="block aspect-square w-full object-cover"
            />
            <Corner hue="coral" className="left-0 top-0" />
            <Corner hue="jade" className="right-0 top-0 rotate-90" />
            <Corner hue="violet" className="bottom-0 right-0 rotate-180" />
            <Corner hue="saffron" className="bottom-0 left-0 -rotate-90" />
          </div>
          <figcaption className="hand absolute bottom-3 left-0 right-0 text-center text-[20px] text-ink">Sainath, Hyderabad</figcaption>
        </figure>
      </Tilt>
    </Reveal>
  );
}

const NOTE_HUES: Hue[] = ["saffron", "jade", "magenta", "sky"];
const NOTE_TILT = [-3, 2, -1.5, 3];

export default function About() {
  const reduce = useReducedMotion();
  return (
    <Section id="about" stage="dawn" labelledBy="about-title" className="pb-28 pt-12 md:pb-36 md:pt-20">
      <Floater name="fox" hues={["coral", "saffron"]} className="right-[5%] top-[4%] hidden lg:block" size={56} depth={16} scroll={100} rotate={-6} />

      <div className="page relative">
        <div className="grid items-start gap-14 md:grid-cols-[340px_1fr] md:gap-16 lg:gap-24">
          <Portrait />

          <div>
            <SectionHead id="about-title" index="07" label="About" title="Hi, I'm Sainath Bottupally." hue="saffron" className="!mb-8" />
            <Reveal>
              <div className="max-w-prose space-y-5 text-[18px] leading-relaxed text-ink md:text-[19px]">
                {about.paragraphs.map((p) => (
                  <p key={p} className="m-0">
                    {p}
                  </p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.08} className="mt-9">
              <p className="sr-only">{about.languages}</p>
              <ul aria-hidden className="m-0 flex list-none flex-wrap gap-3 p-0">
                {about.languageFlags.map((l, i) => (
                  <li key={l.name} className="relative flex items-center gap-3 rounded-2xl bg-white py-2 pl-2 pr-4 shadow-paper ring-1 ring-ink/5">
                    <span
                      className="paper-flat grid h-10 min-w-10 place-items-center rounded-xl px-2 text-[15px] font-semibold text-ink"
                      style={paperVars((["coral", "saffron", "azure", "jade"] as Hue[])[i])}
                    >
                      {l.native}
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[14.5px] font-semibold text-ink">{l.name}</span>
                      {l.note && <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-muted">{l.note}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <div className="mt-12">
              <p className="hand text-[24px] text-violet-deep">Ask me about…</p>
              <ul aria-label="Ask me about" className="m-0 mt-3 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-4">
                {about.askMeAbout.map((t, i) => (
                  <motion.li
                    key={t}
                    className="paper dogear relative flex min-h-[120px] items-end rounded-[6px] p-4 text-[16px] font-semibold leading-snug text-ink shadow-paper"
                    style={{ ...paperVars(NOTE_HUES[i], "#fbf7f0"), ["--ear" as string]: "20px" } as MotionStyle}
                    initial={reduce ? { opacity: 0, rotate: NOTE_TILT[i] } : { opacity: 0, y: 30, rotate: NOTE_TILT[i] * 4 }}
                    whileInView={{ opacity: 1, y: 0, rotate: NOTE_TILT[i] }}
                    whileHover={reduce ? undefined : { y: -6, rotate: 0 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.6, ease: EASE, delay: i * 0.07 }}
                  >
                    {t}
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
