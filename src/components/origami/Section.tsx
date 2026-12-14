/*
 * Section stages and headings. Each section is a sheet on a stage (night, dawn,
 * day, dusk, sunset); a sheet can overlap the one above with a folded top edge.
 */
import type { ReactNode } from "react";
import { paperVars, type Hue } from "../../lib/palette";
import { Reveal } from "../ink";

export type Stage = "night" | "twilight" | "dawn" | "day" | "mint" | "dusk" | "sunset";

// literal class names, so Tailwind keeps them
const STAGE_CLASS: Record<Stage, string> = {
  night: "stage-night",
  twilight: "stage-twilight",
  dawn: "stage-dawn",
  day: "stage-day",
  mint: "stage-mint",
  dusk: "stage-dusk",
  sunset: "stage-sunset",
};

/** The colour along each stage's top edge, for the folded edge to match. */
const TOP_COLOR: Record<Stage, string> = {
  night: "#090a22",
  twilight: "#14133d",
  dawn: "#fbf7f0",
  day: "#fbf7f0",
  mint: "#fbf7f0",
  dusk: "#1a1440",
  sunset: "#0f0f30",
};

/** The top edge of a sheet laid over the previous one: two facets meeting at a crease. */
function FoldEdge({ color, flip }: { color: string; flip: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-[44px] w-full md:h-[72px]"
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
    >
      <path d="M0 80 L0 44 L560 0 L1440 50 L1440 80 Z" fill={color} />
      <path d="M0 44 L560 0 L430 80 L0 80 Z" fill="#fff" fillOpacity="0.06" />
      <path d="M560 0 L1440 50 L1440 80 L430 80 Z" fill="#000" fillOpacity="0.05" />
      <path d="M560 0 L430 80" stroke="#fff" strokeOpacity="0.18" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Section({
  id,
  stage,
  edge = false,
  flip = false,
  labelledBy,
  className = "",
  children,
}: {
  id: string;
  stage: Stage;
  /** lay this sheet over the one above with a folded edge */
  edge?: boolean;
  flip?: boolean;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${STAGE_CLASS[stage]} relative isolate scroll-mt-20 ${className}`}>
      {edge && <FoldEdge color={TOP_COLOR[stage]} flip={flip} />}
      {children}
    </section>
  );
}

/** Section number on a little paper ribbon, a short label, a big title, and at most one line under it. */
export function SectionHead({
  index,
  label,
  title,
  lede,
  hue,
  tone = "light",
  id,
  className = "",
}: {
  index: string;
  label: string;
  title: ReactNode;
  lede?: ReactNode;
  hue: Hue;
  tone?: "light" | "dark";
  id: string;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <Reveal className={`mb-12 md:mb-16 ${className}`}>
      <p className="flex items-center gap-3">
        <span
          className="paper-flat inline-flex h-7 items-center pl-3 pr-5 font-mono text-[12px] font-medium tracking-[0.08em] text-ink shadow-paper"
          style={{ ...paperVars(hue), clipPath: "polygon(0 0, 100% 0, calc(100% - 9px) 50%, 100% 100%, 0 100%)" }}
        >
          {index}
        </span>
        <span className={`label ${dark ? "text-cream-muted" : "text-ink-muted"}`}>{label}</span>
      </p>
      <h2
        id={id}
        className={`mt-5 max-w-[20ch] text-[clamp(38px,5.2vw,72px)] font-[600] leading-[1.0] tracking-[-0.03em] ${dark ? "text-cream" : "text-ink"}`}
      >
        {title}
      </h2>
      {lede && (
        <p className={`mt-5 max-w-[58ch] text-[18px] leading-relaxed md:text-[19px] ${dark ? "text-cream-muted" : "text-ink-muted"}`}>
          {lede}
        </p>
      )}
    </Reveal>
  );
}
