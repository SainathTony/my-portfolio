/*
 * Origami figures drawn as flat faces. Each face catches a different amount of
 * light (t: 0 = shadow, 1 = lit), so the same few polygons read as folded paper.
 * `assemble` flies the faces in from scattered positions when scrolled into view.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useSafeId } from "../../lib/useSafeId";
import { shade, type Hue } from "../../lib/palette";

type Face = {
  /** flat x,y pairs in a 100 × 100 box */
  p: number[];
  /** light caught, 0…1 */
  t: number;
  /** which of the figure's hues (index into `hues`) */
  h?: number;
  /** the white back of the paper showing */
  w?: boolean;
};

const C = { x: 50, y: 53 };

function star(): Face[] {
  const R = 47;
  const r = 19;
  const pt = (a: number, rad: number) => [C.x + Math.cos(a) * rad, C.y + Math.sin(a) * rad];
  const faces: Face[] = [];
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    const outer = pt(a, R);
    const inR = pt(a + Math.PI / 5, r);
    const inL = pt(a - Math.PI / 5, r);
    faces.push({ p: [C.x, C.y, ...inL, ...outer], t: 0.42 + (k % 2) * 0.08 });
    faces.push({ p: [C.x, C.y, ...outer, ...inR], t: 0.92 - (k % 2) * 0.08 });
  }
  return faces;
}

function pinwheel(): Face[] {
  const c = [50, 50];
  const s = 44;
  const corners = [
    [50 - s, 50 - s],
    [50 + s, 50 - s],
    [50 + s, 50 + s],
    [50 - s, 50 + s],
  ];
  const mids = [
    [50, 50 - s],
    [50 + s, 50],
    [50, 50 + s],
    [50 - s, 50],
  ];
  const faces: Face[] = [];
  for (let k = 0; k < 4; k++) {
    const next = corners[(k + 1) % 4];
    faces.push({ p: [...c, ...mids[k], ...next], t: 0.7, w: true });
    faces.push({ p: [...c, ...corners[k], ...mids[k]], t: 0.82, h: k });
  }
  return faces;
}

export const FIGURES = {
  plane: [
    { p: [42, 58, 50, 84, 36, 69], t: 0.15, h: 1 },
    { p: [42, 58, 96, 14, 50, 84], t: 0.42, h: 1 },
    { p: [4, 50, 96, 14, 42, 58], t: 0.95 },
  ],
  crane: [
    { p: [52, 46, 60, 52, 86, 7], t: 0.62, h: 1 },
    { p: [60, 52, 68, 58, 86, 7], t: 0.4, h: 1 },
    { p: [55, 73, 67, 61, 97, 30], t: 0.5 },
    { p: [52, 46, 68, 58, 52, 76], t: 0.32 },
    { p: [36, 58, 52, 46, 52, 76], t: 0.74 },
    { p: [37, 61, 49, 73, 12, 29], t: 0.58 },
    { p: [12, 29, 3, 41, 19, 36], t: 0.3 },
    { p: [36, 58, 44, 52, 22, 5], t: 0.98, h: 1 },
    { p: [44, 52, 52, 46, 22, 5], t: 0.8, h: 1 },
  ],
  house: [
    { p: [50, 44, 82, 44, 82, 90, 50, 90], t: 0.36 },
    { p: [18, 44, 50, 44, 50, 90, 18, 90], t: 0.78 },
    { p: [56, 62, 72, 62, 72, 90, 56, 90], t: 0.12, h: 1 },
    { p: [26, 56, 40, 56, 40, 70, 26, 70], t: 1, h: 1 },
    { p: [50, 10, 92, 48, 50, 48], t: 0.48, h: 1 },
    { p: [8, 48, 50, 10, 50, 48], t: 0.95, h: 1 },
  ],
  star: star(),
  pinwheel: pinwheel(),
  cube: [
    { p: [50, 6, 92, 29, 50, 52, 8, 29], t: 0.96 },
    { p: [8, 29, 50, 52, 50, 96, 8, 73], t: 0.62 },
    { p: [50, 52, 92, 29, 92, 73, 50, 96], t: 0.3, h: 1 },
  ],
  boat: [
    { p: [6, 58, 94, 58, 77, 82, 23, 82], t: 0.38 },
    { p: [6, 58, 94, 58, 87, 65, 13, 65], t: 0.72 },
    { p: [50, 8, 80, 58, 50, 58], t: 0.55, h: 1 },
    { p: [50, 8, 50, 58, 20, 58], t: 0.95, h: 1 },
  ],
  envelope: [
    { p: [6, 26, 94, 26, 94, 80, 6, 80], t: 0.6 },
    { p: [6, 26, 50, 58, 6, 80], t: 0.45 },
    { p: [94, 26, 50, 58, 94, 80], t: 0.38 },
    { p: [6, 80, 50, 50, 94, 80], t: 0.82 },
    { p: [6, 26, 94, 26, 50, 60], t: 0.96, h: 1 },
  ],
  fox: [
    { p: [8, 14, 50, 40, 30, 52], t: 0.9 },
    { p: [92, 14, 70, 52, 50, 40], t: 0.5 },
    { p: [30, 52, 50, 40, 50, 92], t: 0.78 },
    { p: [50, 40, 70, 52, 50, 92], t: 0.36 },
    { p: [8, 14, 22, 30, 14, 34], t: 0.25, h: 1 },
    { p: [92, 14, 86, 34, 78, 30], t: 0.2, h: 1 },
    { p: [44, 80, 56, 80, 50, 92], t: 0.1, h: 1 },
  ],
} satisfies Record<string, Face[]>;

export type FigureName = keyof typeof FIGURES;

function centroid(p: number[]) {
  let x = 0;
  let y = 0;
  const n = p.length / 2;
  for (let i = 0; i < p.length; i += 2) {
    x += p[i];
    y += p[i + 1];
  }
  return [x / n, y / n];
}

/** Deterministic scatter per face, so assembly looks the same on every visit. */
function scatter(i: number) {
  const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return a - Math.floor(a);
}

export function Origami({
  name,
  hues,
  className = "",
  assemble = false,
  delay = 0,
  label,
  shadow = false,
}: {
  name: FigureName;
  /** paper colours; faces pick by index, falling back to the first */
  hues: Hue[];
  className?: string;
  /** fold the faces into place when scrolled into view */
  assemble?: boolean;
  delay?: number;
  /** accessible name; omit for decorative figures */
  label?: string;
  /** a soft contact shadow under the figure */
  shadow?: boolean;
}) {
  const id = useSafeId();
  const reduce = useReducedMotion();
  const faces: Face[] = FIGURES[name];
  const hueOf = (f: Face) => hues[f.h ?? 0] ?? hues[0];

  return (
    <svg
      viewBox="0 0 100 100"
      className={`overflow-visible ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        {faces.map((f, i) => (
          <linearGradient key={i} id={`${id}-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={f.w ? "#FFFCF6" : shade(hueOf(f), f.t + 0.12)} />
            <stop offset="1" stopColor={f.w ? "#E2DAEE" : shade(hueOf(f), f.t - 0.14)} />
          </linearGradient>
        ))}
        {shadow && (
          <radialGradient id={`${id}-sh`}>
            <stop offset="0" stopColor="#0b0a24" stopOpacity="0.35" />
            <stop offset="1" stopColor="#0b0a24" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {shadow && <ellipse cx="50" cy="99" rx="34" ry="4.5" fill={`url(#${id}-sh)`} />}
      {faces.map((f, i) => {
        const common = {
          points: f.p.join(" "),
          fill: `url(#${id}-${i})`,
          stroke: "rgba(255,255,255,0.32)",
          strokeWidth: 0.4,
          strokeLinejoin: "round" as const,
        };
        if (!assemble) return <polygon key={i} {...common} />;
        const [cx, cy] = centroid(f.p);
        const s = scatter(i + name.length);
        const dx = (cx - 50) * 0.7 + (s - 0.5) * 30;
        const dy = (cy - 50) * 0.7 - 18 - s * 16;
        return (
          <motion.polygon
            key={i}
            {...common}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: dx, y: dy, rotate: (s - 0.5) * 120, scale: 0.6 }}
            whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={
              reduce
                ? { duration: 0.3 }
                : { type: "spring", stiffness: 120, damping: 16, mass: 0.9, delay: delay + i * 0.07 }
            }
          />
        );
      })}
    </svg>
  );
}
