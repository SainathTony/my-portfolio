/*
 * Background scenery: parallax layers of folded paper shards, floating figures
 * and a faint crease pattern. Decorative only (aria-hidden).
 *
 * Each layer nests three transforms so they never fight:
 *   scroll parallax (framer) → pointer parallax (lib/motion) → idle drift (CSS).
 */
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { rng } from "../../lib/sketch";
import { shade, type Hue } from "../../lib/palette";
import { usePointerDepth } from "../../lib/motion";
import { Origami, type FigureName } from "./Figure";

/* ------------------------------------------------------------ the layer */

function Layer({
  scroll,
  depth,
  drift,
  className = "",
  children,
}: {
  /** px the layer travels against the scroll while its section passes */
  scroll: number;
  /** px it follows the pointer */
  depth: number;
  /** idle drift (CSS vars for .drift), or none */
  drift?: CSSProperties;
  className?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [scroll, -scroll]);
  usePointerDepth(pointer, depth);
  return (
    <div ref={box} aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <motion.div className="absolute inset-0" style={{ y }}>
        <div ref={pointer} className="absolute inset-0">
          <div className={`absolute inset-0 ${drift ? "drift" : ""}`} style={drift}>
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* --------------------------------------------------------------- shards */

type Pt = [number, number];
type Shard = { a: Pt[]; b: Pt[]; ca: string; cb: string; crease: [Pt, Pt] };

const VIEW: [number, number] = [1600, 1000];

function makeShards(
  seed: number,
  count: number,
  hues: Hue[],
  [minR, maxR]: [number, number],
  avoid?: [number, number, number, number],
): Shard[] {
  const r = rng(seed);
  const out: Shard[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 40) {
    const cx = r() * VIEW[0];
    const cy = r() * VIEW[1];
    if (avoid && cx > avoid[0] && cx < avoid[2] && cy > avoid[1] && cy < avoid[3]) continue;
    const rad = minR + r() * (maxR - minR);
    const th = r() * Math.PI * 2;
    const v = (a: number, k: number): Pt => [cx + Math.cos(a) * rad * k, cy + Math.sin(a) * rad * k];
    const v0 = v(th, 1);
    const v1 = v(th + 2.0 + r() * 0.5, 0.7 + r() * 0.35);
    const v2 = v(th + 4.1 + r() * 0.5, 0.7 + r() * 0.35);
    const s = 0.35 + r() * 0.3;
    const m: Pt = [v1[0] + (v2[0] - v1[0]) * s, v1[1] + (v2[1] - v1[1]) * s];
    const hue = hues[Math.floor(r() * hues.length)];
    out.push({
      a: [v0, v1, m],
      b: [v0, m, v2],
      ca: shade(hue, 0.72 + r() * 0.26),
      cb: shade(hue, 0.18 + r() * 0.26),
      crease: [v0, m],
    });
  }
  return out;
}

const pts = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

export function Shards({
  seed,
  count = 12,
  hues,
  size = [40, 120],
  scroll = 60,
  depth = 14,
  blur = 0,
  opacity = 1,
  avoid,
  drift,
  className = "",
}: {
  seed: number;
  count?: number;
  hues: Hue[];
  size?: [number, number];
  scroll?: number;
  depth?: number;
  blur?: number;
  opacity?: number;
  /** viewBox rect (1600 × 1000) to keep clear, e.g. behind a headline */
  avoid?: [number, number, number, number];
  drift?: CSSProperties;
  className?: string;
}) {
  // cheap and deterministic; these layers render once
  const shards = makeShards(seed, count, hues, size, avoid);
  return (
    <Layer scroll={scroll} depth={depth} drift={drift} className={className}>
      <svg
        viewBox={`0 0 ${VIEW[0]} ${VIEW[1]}`}
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        style={{ filter: blur ? `blur(${blur}px)` : undefined, opacity }}
      >
        {shards.map((s, i) => (
          <g key={i}>
            <polygon points={pts(s.a)} fill={s.ca} />
            <polygon points={pts(s.b)} fill={s.cb} />
            <line
              x1={s.crease[0][0]}
              y1={s.crease[0][1]}
              x2={s.crease[1][0]}
              y2={s.crease[1][1]}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth={1}
            />
          </g>
        ))}
      </svg>
    </Layer>
  );
}

/* ------------------------------------------------------- floating figures */

export function Floater({
  name,
  hues,
  className,
  size = 64,
  depth = 20,
  scroll = 80,
  rotate = 0,
  dur = 10,
  delay = 0,
  blur = 0,
}: {
  name: FigureName;
  hues: Hue[];
  /** position, e.g. "left-[8%] top-[20%]" */
  className: string;
  size?: number;
  depth?: number;
  scroll?: number;
  rotate?: number;
  dur?: number;
  delay?: number;
  blur?: number;
}) {
  return (
    <Layer
      scroll={scroll}
      depth={depth}
      drift={
        {
          "--dur": `${dur}s`,
          "--delay": `${-delay}s`,
          "--r0": `${rotate}deg`,
          "--r1": `${rotate + 7}deg`,
          "--dx": "10px",
          "--dy": "-18px",
        } as CSSProperties
      }
    >
      <div className={`absolute ${className}`} style={{ width: size, height: size, filter: blur ? `blur(${blur}px)` : undefined }}>
        <Origami name={name} hues={hues} className="h-full w-full drop-shadow-[0_18px_22px_rgba(0,0,0,0.35)]" />
      </div>
    </Layer>
  );
}

/* --------------------------------------------------------- crease pattern */

/**
 * A square's crease pattern, origami notation: mountain folds solid, valley folds dashed.
 * Sits very faintly behind headlines — the plan before the fold.
 */
export function CreasePattern({ className = "", stroke = "currentColor" }: { className?: string; stroke?: string }) {
  const S = 400;
  const h = S / 2;
  const t = Math.tan(Math.PI / 8) * h; // 22.5°
  const mountain: [number, number, number, number][] = [
    [0, 0, S, S],
    [S, 0, 0, S],
    [h, 0, S, h],
    [S, h, h, S],
    [h, S, 0, h],
    [0, h, h, 0],
  ];
  const valley: [number, number, number, number][] = [
    [h, 0, h, S],
    [0, h, S, h],
    [0, 0, h, t],
    [0, 0, t, h],
    [S, 0, h, t],
    [S, 0, S - t, h],
    [S, S, h, S - t],
    [S, S, S - t, h],
    [0, S, h, S - t],
    [0, S, t, h],
  ];
  return (
    <svg viewBox={`-2 -2 ${S + 4} ${S + 4}`} className={className} aria-hidden fill="none" stroke={stroke}>
      <rect x="0" y="0" width={S} height={S} strokeWidth="1.2" />
      {mountain.map(([a, b, c, d], i) => (
        <line key={`m${i}`} x1={a} y1={b} x2={c} y2={d} strokeWidth="1" />
      ))}
      {valley.map(([a, b, c, d], i) => (
        <line key={`v${i}`} x1={a} y1={b} x2={c} y2={d} strokeWidth="1" strokeDasharray="6 6" />
      ))}
    </svg>
  );
}
