/*
 * Small shared primitives: the entrance animation, self-drawing paths, rubber
 * stamps and evidence chips. Hand-drawn marks are kept for the few human
 * annotations; everything else is crisp folded paper (see ./origami).
 */
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import type { CSSProperties } from "react";
import { squiggle } from "../lib/sketch";
import { useBoxSize } from "../lib/useBoxSize";
import { useSafeId } from "../lib/useSafeId";
import type { ProjectTag } from "../types/portfolio";

export const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ Reveal */

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** rise distance in px */
  y?: number;
};

/** Opacity + rise, once, at 25% visibility. */
export function Reveal({ delay = 0, y = 18, children, ...rest }: RevealProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reduce ? 0.2 : 0.75, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Folds down from its top crease into view, once. For tiles and cards, not long text. */
export function FoldIn({ delay = 0, children, className, style, ...rest }: HTMLMotionProps<"div"> & { delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={{ transformOrigin: "50% 0%", transformPerspective: 1000, ...style }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -80 }}
      whileInView={{ opacity: 1, rotateX: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={reduce ? { duration: 0.2 } : { type: "spring", stiffness: 90, damping: 15, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------- DrawPath */

/** An SVG path that draws itself on when in view. */
export function DrawPath({
  d,
  delay = 0,
  duration = 1.1,
  stroke = "currentColor",
  strokeWidth = 1.6,
  dashed = false,
  className,
  style,
}: {
  d: string;
  delay?: number;
  duration?: number;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  const maskId = `draw-${useSafeId()}`;
  if (dashed) {
    return (
      <g className={className} style={style}>
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <motion.path
              d={d}
              fill="none"
              stroke="#fff"
              strokeWidth={strokeWidth * 5}
              strokeLinecap="round"
              initial={{ pathLength: reduce ? 1 : 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: reduce ? 0 : duration, ease: [0.65, 0, 0.35, 1], delay }}
            />
          </mask>
        </defs>
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="5 7"
          mask={`url(#${maskId})`}
        />
      </g>
    );
  }
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      initial={reduce ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
      // Always land on pathLength 1: the server render (and first client pass) can't know about
      // reduced motion, so `initial` may already have set pathLength to 0 by the time `reduce` flips.
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        pathLength: { duration: reduce ? 0 : duration, ease: [0.65, 0, 0.35, 1], delay: reduce ? 0 : delay },
        opacity: { duration: reduce ? 0.2 : 0.01, delay: reduce ? 0 : delay },
      }}
    />
  );
}

/* ---------------------------------------------------------- HandUnderline */

/** A loose marker squiggle that fills its own (CSS-sized) box. */
export function HandUnderline({ seed = 3, color = "currentColor", className = "" }: { seed?: number; color?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [ref, size] = useBoxSize<SVGSVGElement>();
  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox={size ? `0 0 ${size.w} 10` : undefined}
      preserveAspectRatio="none"
      className={`pointer-events-none overflow-visible ${className}`}
    >
      {size && (
        <motion.path
          d={squiggle(size.w, seed)}
          fill="none"
          stroke={color}
          strokeWidth={2.4}
          strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.8, ease: EASE, delay: 0.2 }}
        />
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ Stamp */

/**
 * Rubber stamp with uneven ink. `press` brings it down when scrolled into view:
 * it lands a touch oversized and skewed, then settles, like a hand stamping a card.
 */
export function Stamp({
  text,
  rotate = -8,
  className = "",
  size = "md",
  press = false,
  delay = 0.25,
  color = "#E0412C",
}: {
  text: string;
  rotate?: number;
  className?: string;
  size?: "sm" | "md";
  press?: boolean;
  delay?: number;
  color?: string;
}) {
  const id = useSafeId();
  const reduce = useReducedMotion();
  const fs = size === "sm" ? 11 : 13.5;
  const padX = size === "sm" ? 9 : 12;
  const h = size === "sm" ? 26 : 34;
  const w = Math.round(text.length * fs * 0.68 + padX * 2);
  const motionProps = press
    ? {
        initial: reduce ? { opacity: 0, rotate } : { opacity: 0, scale: 1.55, rotate: rotate - 9 },
        whileInView: { opacity: 1, scale: 1, rotate },
        viewport: { once: true, amount: 0.9 },
        transition: reduce
          ? { duration: 0.2, delay }
          : {
              delay,
              opacity: { duration: 0.08, delay },
              scale: { type: "spring" as const, stiffness: 520, damping: 22, mass: 0.7, delay },
              rotate: { type: "spring" as const, stiffness: 380, damping: 18, delay },
            },
      }
    : { style: { transform: `rotate(${rotate}deg)` } };
  return (
    <motion.svg
      aria-label={text}
      role="img"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className={`pointer-events-none select-none ${className}`}
      {...motionProps}
    >
      <defs>
        <filter id={`ink-${id}`} x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={text.length} result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" result="mask" />
          <feComposite in="SourceGraphic" in2="mask" operator="in" result="inked" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="1" seed={3} result="warp" />
          <feDisplacementMap in="inked" in2="warp" scale="1.6" />
        </filter>
      </defs>
      <g filter={`url(#ink-${id})`} fill="none" stroke={color}>
        <rect x="1.5" y="1.5" width={w - 3} height={h - 3} rx="3" strokeWidth="2" />
        <rect x="4.5" y="4.5" width={w - 9} height={h - 9} rx="2" strokeWidth="0.9" />
        <text
          x={w / 2}
          y={h / 2 + fs * 0.36}
          textAnchor="middle"
          fill={color}
          stroke="none"
          style={{ font: `600 ${fs}px "IBM Plex Mono", monospace`, letterSpacing: "0.12em" }}
        >
          {text}
        </text>
      </g>
    </motion.svg>
  );
}

/* ------------------------------------------------------------ ProjectChips */

/** Small mono tags naming where something was used — evidence, not decoration. */
export function ProjectChips({
  tags,
  className = "",
  tone = "light",
}: {
  tags: ProjectTag[];
  className?: string;
  tone?: "light" | "dark" | "paper";
}) {
  const style =
    tone === "dark"
      ? "bg-cream/10 text-cream ring-1 ring-cream/15"
      : tone === "paper"
        ? "bg-white/55 text-ink ring-1 ring-ink/10"
        : "bg-ink/[0.06] text-ink-muted ring-1 ring-ink/10";
  return (
    <span className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((t) => (
        <span key={t} className={`chip ${style}`}>
          {t}
        </span>
      ))}
    </span>
  );
}
