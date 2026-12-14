import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { aiIntro, aiNotes } from "../data/portfolioData";
import type { AINote } from "../types/portfolio";
import { PAPER, paperVars, shade, type Hue } from "../lib/palette";
import { DrawPath } from "../components/ink";
import { useSafeId } from "../lib/useSafeId";
import { Origami, type FigureName } from "../components/origami/Figure";
import { Garland, type GarlandItem } from "../components/origami/Garland";
import { Section, SectionHead } from "../components/origami/Section";
import { Shards } from "../components/origami/Scenery";

type NodeId = "people" | "agent" | "mcp" | "data" | "workflows" | "services";
type Box = [x: number, y: number, w: number, h: number];
type Edge = {
  from: [number, number];
  to: [number, number];
  bend: number;
  label?: [string, number, number];
  /** the two nodes this edge connects — packets on it stay bright when either is active */
  link: [NodeId, NodeId];
};

const NODE: Record<NodeId, { title: string; note: string; hue: Hue }> = {
  people: { title: "People", note: "ask in plain words", hue: "saffron" },
  agent: { title: "LLM agent", note: "plans, calls tools", hue: "violet" },
  mcp: { title: "MCP server", note: "context + actions", hue: "coral" },
  data: { title: "Internal data", note: "spread across apps", hue: "jade" },
  workflows: {
    title: "Admin workflows",
    note: "repetitive ops tasks",
    hue: "azure",
  },
  services: { title: "Product services", note: "its own APIs", hue: "magenta" },
};

const LAYOUTS: Record<
  "wide" | "tall",
  {
    view: [number, number];
    boxes: Record<NodeId, Box>;
    edges: Edge[];
    mine: [number, number, string];
    returnLabel: [number, number, number];
  }
> = {
  wide: {
    view: [640, 410],
    boxes: {
      people: [18, 46, 168, 74],
      agent: [252, 46, 156, 74],
      mcp: [252, 222, 156, 84],
      data: [470, 134, 160, 66],
      workflows: [470, 226, 160, 66],
      services: [470, 318, 160, 66],
    },
    edges: [
      {
        from: [190, 83],
        to: [246, 83],
        bend: -0.12,
        label: ["asks", 200, 70],
        link: ["people", "agent"],
      },
      {
        from: [330, 126],
        to: [330, 214],
        bend: 0.12,
        label: ["tool calls", 342, 176],
        link: ["agent", "mcp"],
      },
      { from: [412, 248], to: [464, 172], bend: -0.12, link: ["mcp", "data"] },
      {
        from: [412, 264],
        to: [464, 260],
        bend: 0.05,
        link: ["mcp", "workflows"],
      },
      {
        from: [412, 284],
        to: [464, 350],
        bend: 0.12,
        link: ["mcp", "services"],
      },
      {
        from: [258, 126],
        to: [112, 128],
        bend: -0.35,
        link: ["agent", "people"],
      },
    ],
    mine: [70, 272, "the part I build →"],
    returnLabel: [150, 182, -4],
  },
  tall: {
    view: [340, 640],
    boxes: {
      people: [86, 18, 168, 68],
      agent: [86, 150, 168, 68],
      mcp: [86, 292, 168, 76],
      data: [6, 452, 158, 62],
      workflows: [176, 452, 158, 62],
      services: [91, 550, 158, 62],
    },
    edges: [
      {
        from: [178, 90],
        to: [178, 144],
        bend: 0.1,
        label: ["asks", 190, 124],
        link: ["people", "agent"],
      },
      {
        from: [178, 222],
        to: [178, 286],
        bend: -0.1,
        label: ["tool calls", 190, 260],
        link: ["agent", "mcp"],
      },
      { from: [140, 372], to: [92, 446], bend: -0.1, link: ["mcp", "data"] },
      {
        from: [214, 372],
        to: [252, 446],
        bend: 0.1,
        link: ["mcp", "workflows"],
      },
      {
        from: [170, 372],
        to: [170, 544],
        bend: 0.04,
        link: ["mcp", "services"],
      },
      { from: [82, 196], to: [82, 58], bend: -0.3, link: ["agent", "people"] },
    ],
    mine: [262, 334, "← I build"],
    returnLabel: [22, 160, -90],
  },
};

/** A smooth curve between two points, bent by `bend` × its length, plus the heading at its end. */
function curve(
  [x1, y1]: [number, number],
  [x2, y2]: [number, number],
  bend: number,
) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const cx = (x1 + x2) / 2 + nx * len * bend;
  const cy = (y1 + y2) / 2 + ny * len * bend;
  const a = Math.atan2(y2 - cy, x2 - cx);
  const head = [
    [x2, y2],
    [
      x2 - 9 * Math.cos(a) + 4.5 * Math.sin(a),
      y2 - 9 * Math.sin(a) - 4.5 * Math.cos(a),
    ],
    [
      x2 - 9 * Math.cos(a) - 4.5 * Math.sin(a),
      y2 - 9 * Math.sin(a) + 4.5 * Math.cos(a),
    ],
  ]
    .map((p) => p.map((v) => v.toFixed(1)).join(","))
    .join(" ");
  return {
    d: `M${x1} ${y1} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`,
    head,
  };
}

/* -------------------------------- packets -------------------------------- */

/** When each edge fires in a request's round trip (s): asks → tool calls → fan out → answer. */
const PACKET_TIMING: [start: number, duration: number][] = [
  [0, 0.6],
  [0.65, 0.65],
  [1.35, 0.6],
  [1.45, 0.6],
  [1.55, 0.6],
  [2.3, 1.0],
];
const PACKET_CYCLE = 4.4;

/**
 * A tiny paper plane that flies one edge on a loop while the diagram is on screen.
 * Position and heading are written straight to the DOM, so the loop never re-renders React.
 */
function Packet({
  d,
  timing,
  running,
  dim,
  hue,
}: {
  d: string;
  timing: [number, number];
  running: boolean;
  dim: boolean;
  hue: Hue;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const plane = planeRef.current;
    if (!running || !path || !plane) return;
    const len = path.getTotalLength();
    const [start, duration] = timing;
    const controls = animate(0, 1, {
      duration,
      delay: start,
      ease: [0.45, 0, 0.55, 1],
      repeat: Infinity,
      repeatDelay: PACKET_CYCLE - duration,
      onUpdate: (t) => {
        const at = Math.min(1, Math.max(0, t)) * len;
        const p = path.getPointAtLength(at);
        const q = path.getPointAtLength(Math.min(len, at + 1));
        const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
        plane.setAttribute(
          "transform",
          `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
        );
        plane.style.opacity = t > 0.001 && t < 0.999 ? "1" : "0";
      },
    });
    return () => {
      controls.stop();
      plane.style.opacity = "0";
    };
  }, [running, timing]);

  return (
    <g
      style={{ opacity: dim ? 0.15 : 1, transition: "opacity 200ms ease" }}
      aria-hidden
    >
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      <g ref={planeRef} style={{ opacity: 0 }}>
        <polygon points="8,0 -6,-5 -3,0" fill={PAPER[hue].light} />
        <polygon points="8,0 -3,0 -6,5" fill={PAPER[hue].deep} />
      </g>
    </g>
  );
}

/* ------------------------------- the diagram ------------------------------- */

function Diagram({
  layout,
  active,
  onHover,
}: {
  layout: "wide" | "tall";
  active: Set<string>;
  onHover: (node: NodeId | null) => void;
}) {
  const L = LAYOUTS[layout];
  const id = useSafeId();
  const reduce = useReducedMotion();
  const ids = Object.keys(L.boxes) as NodeId[];
  const svgRef = useRef<SVGSVGElement>(null);
  const onScreen = useInView(svgRef, { amount: 0.3 });
  // wait for the arrows to draw before the first plane sets off
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!onScreen || drawn) return;
    const t = window.setTimeout(() => setDrawn(true), 1600);
    return () => window.clearTimeout(t);
  }, [onScreen, drawn]);
  const running = !reduce && onScreen && drawn;
  const curves = L.edges.map((e) => curve(e.from, e.to, e.bend));

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${L.view[0]} ${L.view[1]}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label="Diagram of the pattern: a person asks an LLM agent; the agent calls tools on an MCP server, which reaches internal data, admin workflows and the product's own services, and the answer comes back."
    >
      <defs>
        {ids.map((n) => (
          <linearGradient key={n} id={`${id}-${n}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={PAPER[NODE[n].hue].light} />
            <stop offset="0.55" stopColor={PAPER[NODE[n].hue].base} />
            <stop offset="1" stopColor={shade(NODE[n].hue, 0.3)} />
          </linearGradient>
        ))}
        <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* edges: drawn on, then a slow flow of dashes shows direction */}
      <g className="text-cream" stroke="currentColor">
        {curves.map((c, i) => {
          const back = i === curves.length - 1;
          return (
            <g key={i} strokeOpacity={0.4}>
              <DrawPath
                d={c.d}
                delay={0.4 + i * 0.12}
                duration={0.6}
                strokeWidth={1.4}
                dashed={back}
              />
              {running && !back && (
                <path
                  d={c.d}
                  fill="none"
                  strokeWidth={1.6}
                  strokeOpacity={0.55}
                  className="dash-flow"
                />
              )}
              <motion.polygon
                points={c.head}
                fill="currentColor"
                stroke="none"
                fillOpacity={0.6}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.9 + i * 0.12 }}
              />
            </g>
          );
        })}
        {L.edges.map(
          (e, i) =>
            e.label && (
              <text
                key={i}
                x={e.label[1]}
                y={e.label[2]}
                className="fill-cream-muted"
                style={{ font: '500 11.5px "IBM Plex Mono", monospace' }}
                stroke="none"
              >
                {e.label[0]}
              </text>
            ),
        )}
        <text
          className="fill-cream-muted"
          stroke="none"
          style={{ font: '500 11.5px "IBM Plex Mono", monospace' }}
          transform={`translate(${L.returnLabel[0]} ${L.returnLabel[1]}) rotate(${L.returnLabel[2]})`}
        >
          answer / done
        </text>
      </g>

      {/* nodes: sheets of paper with a crease and a folded corner */}
      {ids.map((n, i) => {
        const [x, y, w, h] = L.boxes[n];
        const on = active.has(n);
        const isMcp = n === "mcp";
        const ear = 14;
        return (
          <motion.g
            key={n}
            onMouseEnter={() => onHover(n)}
            onMouseLeave={() => onHover(null)}
            className="cursor-default"
            style={{ originX: 0.5, originY: 0 }}
            initial={
              reduce ? { opacity: 0 } : { opacity: 0, rotateX: -80, y: -8 }
            }
            whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={
              reduce
                ? { duration: 0.2 }
                : {
                    type: "spring",
                    stiffness: 110,
                    damping: 14,
                    delay: 0.1 + i * 0.09,
                  }
            }
          >
            {(on || isMcp) && (
              <rect
                x={x}
                y={y + 6}
                width={w}
                height={h}
                rx={14}
                fill={PAPER[NODE[n].hue].base}
                opacity={on ? 0.75 : 0.45}
                filter={`url(#${id}-glow)`}
                style={{ transition: "opacity 200ms ease" }}
              />
            )}
            <path
              d={`M${x + 12} ${y} H${x + w - ear} L${x + w} ${y + ear} V${y + h - 12} Q${x + w} ${y + h} ${x + w - 12} ${y + h} H${x + 12} Q${x} ${y + h} ${x} ${y + h - 12} V${y + 12} Q${x} ${y} ${x + 12} ${y} Z`}
              fill={`url(#${id}-${n})`}
              stroke={on ? "#fff" : "rgba(255,255,255,.35)"}
              strokeWidth={on ? 2 : 0.8}
            />
            {/* crease */}
            <path
              d={`M${x + w * 0.62} ${y} L${x + w * 0.38} ${y + h}`}
              stroke="rgba(255,255,255,.35)"
              strokeWidth={1}
            />
            <path
              d={`M${x + w * 0.38} ${y + h} L${x + w * 0.62} ${y} L${x + w - ear} ${y} L${x + w} ${y + ear} L${x + w} ${y + h - 12} Q${x + w} ${y + h} ${x + w - 12} ${y + h} Z`}
              fill="rgba(0,0,0,.08)"
            />
            {/* folded corner */}
            <path
              d={`M${x + w - ear} ${y} L${x + w - ear} ${y + ear} L${x + w} ${y + ear} Z`}
              fill="#fff8ee"
              opacity={0.9}
            />
            <text
              x={x + 14}
              y={y + h / 2 - 3}
              className="fill-ink"
              style={{ font: '600 15.5px "IBM Plex Sans", sans-serif' }}
            >
              {NODE[n].title}
            </text>
            <text
              x={x + 14}
              y={y + h / 2 + 16}
              style={{
                font: '400 12.5px "IBM Plex Sans", sans-serif',
                fill: "rgba(23,21,46,.72)",
              }}
            >
              {NODE[n].note}
            </text>
          </motion.g>
        );
      })}

      {/* requests making their round trip */}
      {L.edges.map((e, i) => (
        <Packet
          key={i}
          d={curves[i].d}
          timing={PACKET_TIMING[i]}
          running={running}
          dim={active.size > 0 && !e.link.some((n) => active.has(n))}
          hue={i === L.edges.length - 1 ? "saffron" : "coral"}
        />
      ))}

      {/* the bit that's mine: the one handwritten note here */}
      <motion.text
        x={L.mine[0]}
        y={L.mine[1]}
        className="fill-saffron"
        style={{ font: '700 20px "Kalam", cursive' }}
        transform={`rotate(-6 ${L.mine[0]} ${L.mine[1]})`}
        initial={{ opacity: 0, y: reduce ? 0 : 4 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1.5, duration: 0.4 }}
      >
        {L.mine[2]}
      </motion.text>
    </svg>
  );
}

/* --------------------------------- cards --------------------------------- */

const CARD_LOOK: Record<AINote["id"], { figure: FigureName; hues: Hue[] }> = {
  mcp: { figure: "cube", hues: ["coral", "saffron"] },
  translation: { figure: "envelope", hues: ["jade", "azure"] },
  agents: { figure: "crane", hues: ["violet", "magenta"] },
  product: {
    figure: "pinwheel",
    hues: ["magenta", "saffron", "azure", "jade"],
  },
};

function Card({
  note,
  on,
  onHover,
}: {
  note: AINote;
  on: boolean;
  onHover: (id: AINote["id"] | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const look = CARD_LOOK[note.id];
  const panel = `ai-more-${note.id}`;
  return (
    <li
      onMouseEnter={() => onHover(note.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(note.id)}
      onBlur={() => onHover(null)}
      className={`relative rounded-2xl p-5 ring-1 transition-[background-color,box-shadow] duration-300 sm:p-6 ${
        on ? "bg-white/[0.09] ring-white/25" : "bg-white/[0.035] ring-white/10"
      }`}
    >
      <div className="flex items-start gap-4">
        <Origami
          name={look.figure}
          hues={look.hues}
          className="mt-1 h-12 w-12 shrink-0"
          assemble
        />
        <div className="min-w-0">
          <h3 className="text-[22px] font-[600] leading-tight tracking-[-0.015em] text-cream">
            {note.title}
          </h3>
          <p className="mt-1.5 text-[15.5px] leading-relaxed text-cream-muted">
            {note.short}
          </p>
          <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
            {note.metrics.map((m) => (
              <li
                key={m}
                className="paper-flat chip font-medium normal-case tracking-normal text-ink"
                style={paperVars(look.hues[0])}
              >
                {m}
              </li>
            ))}
          </ul>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panel}
            onClick={() => setOpen((o) => !o)}
            className="mt-3 inline-flex min-h-[32px] items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.08em] text-cream-muted transition-colors hover:text-cream"
          >
            {open ? "Fold it up" : "Unfold the detail"}
            <span
              aria-hidden
              className={`inline-block transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            >
              ▾
            </span>
          </button>
          <div
            id={panel}
            className={`fold-panel ${open ? "is-open" : ""}`}
            aria-hidden={!open}
          >
            <div>
              <p className="m-0 pt-2 text-[15px] leading-relaxed text-cream/85">
                {note.body}
              </p>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

/* --------------------------------- section --------------------------------- */

// The core stack, as it appears in the toolbox, each folded as its own figure
const STACK: GarlandItem[] = [
  { name: "TypeScript", figure: "butterfly", hues: ["azure", "sky"] },
  { name: "Node.js", figure: "hex", hues: ["jade", "leaf"] },
  { name: "Java · Spring\u00a0Boot", figure: "cup", hues: ["coral", "leaf"] },
  { name: "React", figure: "atom", hues: ["sky", "azure"] },
  { name: "Kotlin", figure: "kite", hues: ["violet", "magenta", "saffron"] },
  { name: "AWS", figure: "cloud", hues: ["saffron", "coral"] },
  { name: "LLM agents", figure: "plane", hues: ["violet", "magenta"] },
  {
    name: "MCP servers",
    figure: "pinwheel",
    hues: ["coral", "saffron", "jade", "violet"],
    spins: true,
  },
  { name: "LangGraph", figure: "star", hues: ["magenta"] },
  { name: "PostgreSQL", figure: "elephant", hues: ["azure", "sky"] },
  { name: "Redis", figure: "stack", hues: ["coral", "magenta"] },
  { name: "Terraform", figure: "mountains", hues: ["violet", "azure"] },
];

export default function AIWork() {
  const [hoverNote, setHoverNote] = useState<AINote["id"] | null>(null);
  const [hoverNode, setHoverNode] = useState<NodeId | null>(null);

  const activeNodes = new Set<string>(
    hoverNote
      ? (aiNotes.find((n) => n.id === hoverNote)?.nodes ?? [])
      : hoverNode
        ? [hoverNode]
        : [],
  );
  const noteOn = (n: AINote) =>
    hoverNote === n.id || (!!hoverNode && n.nodes.includes(hoverNode));

  return (
    <Section
      id="ai"
      stage="twilight"
      labelledBy="ai-title"
      className="pb-24 md:pb-32"
    >
      {/* the core stack, strung across the seam between the hero and this section */}
      <div className="page relative -mt-2 mb-16 md:mb-24">
        <Garland items={STACK} label="Core stack" />
        <p className="label mt-7 text-right text-[10.5px] normal-case tracking-[0.04em] text-cream-faint">
          fig. 1 — the core stack, one fold each
          <span className="motion-reduce:hidden"> · give it a nudge</span>
        </p>
      </div>

      <Shards
        seed={21}
        count={7}
        hues={["violet", "azure"]}
        size={[80, 200]}
        blur={12}
        opacity={0.25}
        scroll={60}
        depth={-10}
      />
      <Shards
        seed={27}
        count={6}
        hues={["coral", "magenta", "saffron"]}
        size={[16, 40]}
        scroll={150}
        depth={20}
        opacity={0.75}
        avoid={[200, 0, 1400, 1000]}
      />

      <div className="page relative">
        <SectionHead
          id="ai-title"
          index="01"
          label="AI work"
          title={aiIntro.title}
          lede={aiIntro.body}
          hue="violet"
          tone="dark"
        />

        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative rounded-[28px] bg-white/[0.03] p-5 ring-1 ring-white/10 backdrop-blur-sm sm:p-8">
              <p className="label mb-5 text-[11px] text-cream-faint">
                fig. 2 — the pattern I build (simplified)
              </p>
              <div className="hidden sm:block">
                <Diagram
                  layout="wide"
                  active={activeNodes}
                  onHover={setHoverNode}
                />
              </div>
              <div className="mx-auto max-w-[360px] sm:hidden">
                <Diagram
                  layout="tall"
                  active={activeNodes}
                  onHover={setHoverNode}
                />
              </div>
            </div>
          </div>

          <ol className="m-0 list-none space-y-4 p-0">
            {aiNotes.map((n) => (
              <Card key={n.id} note={n} on={noteOn(n)} onHover={setHoverNote} />
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
