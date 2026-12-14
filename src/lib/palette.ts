/*
 * Origami paper colours. Each paper has a lit tint, a base and a shadowed deep tone;
 * folded faces are shaded between them by how much light they catch.
 */
import type { CSSProperties } from "react";

export type Hue = "coral" | "saffron" | "jade" | "azure" | "violet" | "magenta" | "leaf" | "sky";

export const PAPER: Record<Hue, { light: string; base: string; deep: string }> = {
  coral: { light: "#FFA486", base: "#FF6B4A", deep: "#E0412C" },
  saffron: { light: "#FFE08A", base: "#FFC23D", deep: "#F2911B" },
  jade: { light: "#8DF2D8", base: "#2FD1AE", deep: "#0E9C84" },
  azure: { light: "#A9C3FF", base: "#5B8CFF", deep: "#2F57E0" },
  violet: { light: "#CDB7FF", base: "#A07BFF", deep: "#6B43E8" },
  magenta: { light: "#FFA6CB", base: "#FF5FA2", deep: "#D93775" },
  leaf: { light: "#CDF29E", base: "#9BDB5E", deep: "#4FAE3B" },
  sky: { light: "#B0E8FF", base: "#62CCF5", deep: "#1F9BD6" },
};

/** CSS custom properties for `.paper`, `.paper-flat` and `.dogear`. */
export function paperVars(h: Hue, behind?: string): CSSProperties {
  const p = PAPER[h];
  return {
    "--p-light": p.light,
    "--p-base": p.base,
    "--p-deep": p.deep,
    ...(behind ? { "--behind": behind } : {}),
  } as CSSProperties;
}

/* ------------------------------------------------------------- colour maths */

function parse(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]) {
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
}

export function mix(a: string, b: string, t: number) {
  const A = parse(a);
  const B = parse(b);
  return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}

/**
 * The colour of a folded face that catches `t` of the light (0 = in shadow, 1 = facing the lamp).
 * Shadowed faces drift toward a deep indigo rather than black, the way coloured paper does.
 */
export function shade(h: Hue, t: number) {
  const p = PAPER[h];
  const x = Math.max(0, Math.min(1, t));
  if (x >= 0.5) return mix(p.base, p.light, (x - 0.5) * 2);
  return mix(mix(p.deep, "#1b1446", 0.35), p.base, x * 2);
}
