/*
 * Origami figures drawn as flat faces. Each face catches a different amount of
 * light (t: 0 = shadow, 1 = lit), so the same few polygons read as folded paper.
 * `assemble` flies the faces in from scattered positions when scrolled into view
 * (or when `play` turns true); `back` draws the white reverse of the sheet.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useSafeId } from "../../lib/useSafeId";
import { mix, shade, type Hue } from "../../lib/palette";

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
  const pt = (a: number, rad: number) => [
    C.x + Math.cos(a) * rad,
    C.y + Math.sin(a) * rad,
  ];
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

/** Mirror faces across the vertical centre line, darkening them by `dt` (that side faces away from the light). */
function mirror(faces: Face[], dt = 0): Face[] {
  return faces.map((f) => ({
    ...f,
    p: f.p.map((v, i) => (i % 2 ? v : 100 - v)),
    t: Math.max(0, f.t + dt),
  }));
}

const rad = (deg: number) => (deg * Math.PI) / 180;

function butterfly(): Face[] {
  const left: Face[] = [
    { p: [48, 34, 4, 10, 22, 38], t: 0.96 },
    { p: [48, 34, 22, 38, 10, 56, 48, 51], t: 0.66 },
    { p: [48, 53, 12, 62, 30, 90], t: 0.6, h: 1 },
    { p: [48, 53, 30, 90, 46, 74], t: 0.36, h: 1 },
  ];
  return [
    ...left,
    ...mirror(left, -0.28),
    { p: [47.6, 28, 52.4, 28, 53, 76, 50, 84, 47, 76], t: 0.06 },
  ];
}

/** A hexagonal box seen from above: six sloped sides lit by their angle to the light, and a flat top. */
function hex(): Face[] {
  const v = (k: number, r: number) => [
    50 + Math.cos(rad(-90 + 60 * k)) * r,
    52 + Math.sin(rad(-90 + 60 * k)) * r,
  ];
  const faces: Face[] = [];
  for (let k = 0; k < 6; k++) {
    const t = 0.5 + 0.42 * Math.cos(rad(-60 + 60 * k + 135));
    faces.push({
      p: [...v(k, 47), ...v(k + 1, 47), ...v(k + 1, 25), ...v(k, 25)],
      t,
    });
  }
  faces.push({ p: [0, 1, 2, 3, 4, 5].flatMap((k) => v(k, 25)), t: 0.86, h: 1 });
  return faces;
}

/** Three folded diamonds crossing at the centre (modular origami), with a small lit core. */
function atom(): Face[] {
  const at = (x: number, y: number, deg: number) => [
    50 + x * Math.cos(rad(deg)) - y * Math.sin(rad(deg)),
    52 + x * Math.sin(rad(deg)) + y * Math.cos(rad(deg)),
  ];
  const faces: Face[] = [];
  [120, 60, 0].forEach((deg, i) => {
    const L = at(-49, 0, deg);
    const R = at(49, 0, deg);
    faces.push({ p: [...L, ...at(0, -10, deg), ...R], t: 0.94 - i * 0.07 });
    faces.push({ p: [...L, ...R, ...at(0, 10, deg)], t: 0.42 - i * 0.06 });
  });
  faces.push({
    p: [0, 1, 2, 3, 4, 5].flatMap((k) => at(9, 0, 30 + 60 * k)),
    t: 1,
    h: 1,
  });
  return faces;
}

function elephant(): Face[] {
  const left: Face[] = [
    { p: [36, 22, 5, 9, 3, 55], t: 0.86, h: 1 },
    { p: [36, 22, 3, 55, 32, 50], t: 0.56, h: 1 },
    { p: [50, 12, 36, 22, 39, 50, 50, 60], t: 0.94 },
    { p: [44, 53, 50, 57, 50, 94, 44, 85], t: 0.72 },
    { p: [40, 35, 45.5, 34, 43, 39], t: 0 },
    { p: [42.5, 53, 36, 67, 45.5, 57], t: 1, w: true },
  ];
  return [
    ...left,
    ...mirror(left, -0.3),
    { p: [50, 94, 56, 85, 64, 91], t: 0.5 },
  ];
}

/** Three floating slabs, stacked. */
function stack(): Face[] {
  const w = 40;
  const h = 13;
  const d = 11;
  return [74, 50, 26].flatMap((c, i): Face[] => {
    const hh = i === 1 ? 1 : 0;
    return [
      {
        p: [50 - w, c, 50, c + h, 50, c + h + d, 50 - w, c + d],
        t: 0.55,
        h: hh,
      },
      {
        p: [50, c + h, 50 + w, c, 50 + w, c + d, 50, c + h + d],
        t: 0.26,
        h: hh,
      },
      { p: [50 - w, c, 50, c - h, 50 + w, c, 50, c + h], t: 0.95, h: hh },
    ];
  });
}

/** A paper kite and two bows on its tail. */
function kite(): Face[] {
  const bow = (x: number, y: number): Face[] => [
    { p: [x - 10, y - 5, x, y, x - 10, y + 5], t: 0.9, h: 2 },
    { p: [x, y, x + 10, y - 5, x + 10, y + 5], t: 0.45, h: 2 },
  ];
  return [
    { p: [50, 3, 14, 35, 50, 35], t: 0.96 },
    { p: [50, 3, 50, 35, 86, 35], t: 0.64 },
    { p: [14, 35, 50, 80, 50, 35], t: 0.5, h: 1 },
    { p: [50, 35, 50, 80, 86, 35], t: 0.24, h: 1 },
    { p: [49.3, 80, 50.7, 80, 44.7, 99, 43.3, 99], t: 0.3, h: 1 },
    ...bow(47.9, 86.6),
    ...bow(45.2, 95),
  ];
}

/** A low-poly cloud: an outline of puffs, triangulated through four inner points, on a flat underside. */
function cloud(): Face[] {
  const A = [22, 64];
  const B = [50, 50];
  const C = [78, 62];
  const D = [50, 72];
  const tri = (p: number[][], t: number, h = 0): Face => ({
    p: p.flat(),
    t,
    h,
  });
  return [
    tri([[4, 66], [10, 56], A], 0.85),
    tri([[10, 56], [20, 49], A], 0.96),
    tri([[20, 49], [30, 52], A], 0.8),
    tri([[30, 52], B, A], 0.7),
    tri([[30, 52], [34, 39], B], 0.9),
    tri([[34, 39], [44, 29], B], 0.98),
    tri([[44, 29], [56, 27], B], 0.92),
    tri([[56, 27], [66, 33], B], 0.76),
    tri([[66, 33], [72, 44], B], 0.6),
    tri([[72, 44], C, B], 0.5),
    tri([[72, 44], [80, 41], C], 0.74),
    tri([[80, 41], [90, 47], C], 0.62),
    tri([[90, 47], [97, 60], C], 0.44),
    tri([[97, 60], [95, 78], C], 0.3),
    tri([[5, 78], [4, 66], A], 0.6),
    tri([[5, 78], A, D], 0.56),
    tri([A, B, D], 0.72),
    tri([B, C, D], 0.52),
    tri([D, C, [95, 78]], 0.38),
    tri([[5, 78], D, [95, 78]], 0.46),
    tri(
      [
        [5, 78],
        [95, 78],
        [87, 87],
        [13, 87],
      ],
      0.2,
      1,
    ),
  ];
}

export const FIGURES = {
  butterfly: butterfly(),
  hex: hex(),
  cup: [
    { p: [54, 34, 61, 12, 84, 2], t: 0.94, h: 1 },
    { p: [54, 34, 84, 2, 75, 23], t: 0.5, h: 1 },
    { p: [15, 30, 50, 30, 50, 94, 30, 94], t: 0.8 },
    { p: [50, 30, 85, 30, 70, 94, 50, 94], t: 0.42 },
    { p: [15, 30, 85, 30, 50, 54], t: 0.98 },
  ],
  atom: atom(),
  kite: kite(),
  cloud: cloud(),
  elephant: elephant(),
  stack: stack(),
  mountains: [
    { p: [64, 10, 30, 86, 60, 86], t: 0.78 },
    { p: [64, 10, 60, 86, 98, 86], t: 0.3 },
    { p: [64, 10, 54.6, 31, 58.5, 29, 62.6, 35], t: 0.98, w: true },
    { p: [64, 10, 62.6, 35, 67, 30, 74.4, 33], t: 0.7, w: true },
    { p: [32, 32, 2, 86, 28, 86], t: 0.9, h: 1 },
    { p: [32, 32, 28, 86, 64, 86], t: 0.45, h: 1 },
    { p: [32, 32, 24.2, 46, 27.5, 44.5, 30.8, 48.5], t: 0.98, w: true },
    { p: [32, 32, 30.8, 48.5, 35, 45, 40.5, 47.5], t: 0.7, w: true },
  ],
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

/** The white back of the paper, still shaded by how much light each face catches. */
const backTone = (t: number) =>
  mix("#B4A9D6", "#FFFCF6", Math.max(0, Math.min(1, 0.3 + t * 0.7)));

export function Origami({
  name,
  hues,
  className = "",
  assemble = false,
  play,
  delay = 0,
  label,
  shadow = false,
  back = false,
}: {
  name: FigureName;
  /** paper colours; faces pick by index, falling back to the first */
  hues: Hue[];
  className?: string;
  /** fold the faces into place when scrolled into view */
  assemble?: boolean;
  /** with `assemble`: fold in when this turns true, instead of on scroll */
  play?: boolean;
  delay?: number;
  /** accessible name; omit for decorative figures */
  label?: string;
  /** a soft contact shadow under the figure */
  shadow?: boolean;
  /** the reverse of the sheet: every face white */
  back?: boolean;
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
            <stop
              offset="0"
              stopColor={
                back
                  ? backTone(f.t + 0.12)
                  : f.w
                    ? "#FFFCF6"
                    : shade(hueOf(f), f.t + 0.12)
              }
            />
            <stop
              offset="1"
              stopColor={
                back
                  ? backTone(f.t - 0.14)
                  : f.w
                    ? "#E2DAEE"
                    : shade(hueOf(f), f.t - 0.14)
              }
            />
          </linearGradient>
        ))}
        {shadow && (
          <radialGradient id={`${id}-sh`}>
            <stop offset="0" stopColor="#0b0a24" stopOpacity="0.35" />
            <stop offset="1" stopColor="#0b0a24" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {shadow && (
        <ellipse cx="50" cy="99" rx="34" ry="4.5" fill={`url(#${id}-sh)`} />
      )}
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
        const from = reduce
          ? { opacity: 0 }
          : { opacity: 0, x: dx, y: dy, rotate: (s - 0.5) * 120, scale: 0.6 };
        const to = { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 };
        return (
          <motion.polygon
            key={i}
            {...common}
            initial={from}
            {...(play === undefined
              ? { whileInView: to, viewport: { once: true, amount: 0.4 } }
              : { animate: play ? to : from })}
            transition={
              reduce
                ? { duration: 0.3 }
                : {
                    type: "spring",
                    stiffness: 120,
                    damping: 16,
                    mass: 0.9,
                    delay: delay + i * 0.07,
                  }
            }
          />
        );
      })}
    </svg>
  );
}
