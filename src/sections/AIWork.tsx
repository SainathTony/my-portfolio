import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { aiIntro, aiNotes } from "../data/portfolioData";
import type { AINote } from "../types/portfolio";
import { roughArrow, roughRect } from "../lib/sketch";
import { DrawPath, HandRule, Highlight, Reveal, SectionHeader, Tape } from "../components/ink";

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

const NODE_TEXT: Record<NodeId, [title: string, note: string]> = {
  people: ["People", "ask in plain words"],
  agent: ["LLM agent", "plans, calls tools"],
  mcp: ["MCP server", "context + actions"],
  data: ["Internal data", "spread across apps"],
  workflows: ["Admin workflows", "repetitive ops tasks"],
  services: ["Product services", "its own APIs"],
};

const LAYOUTS: Record<
  "wide" | "tall",
  { view: [number, number]; boxes: Record<NodeId, Box>; edges: Edge[]; mine: [number, number, string]; returnLabel: [number, number, number] }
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
      { from: [190, 74], to: [248, 74], bend: -0.12, label: ["asks", 202, 62], link: ["people", "agent"] },
      { from: [330, 126], to: [330, 216], bend: 0.12, label: ["tool calls", 342, 176], link: ["agent", "mcp"] },
      { from: [412, 248], to: [466, 172], bend: -0.12, link: ["mcp", "data"] },
      { from: [412, 264], to: [466, 260], bend: 0.05, link: ["mcp", "workflows"] },
      { from: [412, 284], to: [466, 350], bend: 0.12, link: ["mcp", "services"] },
      { from: [258, 124], to: [112, 126], bend: -0.35, link: ["agent", "people"] },
    ],
    mine: [74, 272, "the part I build →"],
    returnLabel: [150, 178, -4],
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
      { from: [178, 90], to: [178, 146], bend: 0.1, label: ["asks", 190, 124], link: ["people", "agent"] },
      { from: [178, 222], to: [178, 288], bend: -0.1, label: ["tool calls", 190, 260], link: ["agent", "mcp"] },
      { from: [140, 372], to: [92, 448], bend: -0.1, link: ["mcp", "data"] },
      { from: [214, 372], to: [252, 448], bend: 0.1, link: ["mcp", "workflows"] },
      { from: [170, 372], to: [170, 546], bend: 0.04, link: ["mcp", "services"] },
      { from: [82, 196], to: [82, 56], bend: -0.3, link: ["agent", "people"] },
    ],
    mine: [258, 334, "← I build"],
    returnLabel: [22, 160, -90],
  },
};

/* -------------------------------- packets -------------------------------- */

/**
 * When each edge fires in the request's round trip (s), and the loop length.
 * asks → tool calls → fan out to data / workflows / services → answer comes back.
 */
const PACKET_TIMING: [start: number, duration: number][] = [
  [0, 0.55],
  [0.6, 0.6],
  [1.25, 0.55],
  [1.35, 0.55],
  [1.45, 0.55],
  [2.15, 0.9],
];
const PACKET_CYCLE = 4.2;

/**
 * An ink dot (with a fainter one trailing it) that travels one edge on a loop
 * while the diagram is on screen. Positions are written straight to the DOM,
 * so the loop never re-renders React.
 */
function Packet({
  d,
  timing,
  running,
  dim,
}: {
  d: string;
  timing: [number, number];
  running: boolean;
  dim: boolean;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGCircleElement>(null);
  const tailRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const head = headRef.current;
    const tail = tailRef.current;
    if (!running || !path || !head || !tail) return;
    const len = path.getTotalLength();
    const place = (el: SVGCircleElement, t: number) => {
      const p = path.getPointAtLength(Math.min(1, Math.max(0, t)) * len);
      el.setAttribute("cx", p.x.toFixed(1));
      el.setAttribute("cy", p.y.toFixed(1));
    };
    const [start, duration] = timing;
    const controls = animate(0, 1, {
      duration,
      delay: start,
      ease: [0.45, 0, 0.55, 1],
      repeat: Infinity,
      repeatDelay: PACKET_CYCLE - duration,
      onUpdate: (t) => {
        const visible = t > 0.001 && t < 0.999;
        head.style.opacity = visible ? "1" : "0";
        tail.style.opacity = visible ? "0.35" : "0";
        place(head, t);
        place(tail, t - 0.09);
      },
    });
    return () => {
      controls.stop();
      head.style.opacity = "0";
      tail.style.opacity = "0";
    };
  }, [running, timing]);

  return (
    <g style={{ opacity: dim ? 0.18 : 1, transition: "opacity 200ms ease" }} aria-hidden>
      <path ref={pathRef} d={d} fill="none" stroke="none" />
      <circle ref={tailRef} r={2.6} className="fill-fountain" style={{ opacity: 0 }} />
      <circle ref={headRef} r={4} className="fill-vermilion" style={{ opacity: 0 }} />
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
  const reduce = useReducedMotion();
  const ids = Object.keys(L.boxes) as NodeId[];
  const svgRef = useRef<SVGSVGElement>(null);
  const onScreen = useInView(svgRef, { amount: 0.3 });
  // wait for the arrows to finish drawing before the first packet sets off
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!onScreen || drawn) return;
    const t = window.setTimeout(() => setDrawn(true), 1800);
    return () => window.clearTimeout(t);
  }, [onScreen, drawn]);
  const running = !reduce && onScreen && drawn;
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${L.view[0]} ${L.view[1]}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label="Diagram of the pattern: a person asks an LLM agent; the agent calls tools on an MCP server, which reaches internal data, admin workflows and the product's own services."
    >
      {/* arrows */}
      <g className="text-ink" stroke="currentColor">
        {L.edges.map((e, i) => {
          const a = roughArrow(e.from[0], e.from[1], e.to[0], e.to[1], e.bend, 40 + i, 9);
          const dashed = i === L.edges.length - 1;
          return (
            <g key={i}>
              <DrawPath d={a.shaft} delay={0.5 + i * 0.12} duration={0.6} strokeWidth={1.5} dashed={dashed} />
              <DrawPath d={a.head} delay={1.0 + i * 0.12} duration={0.2} strokeWidth={1.5} />
              {e.label && (
                <motion.text
                  x={e.label[1]}
                  y={e.label[2]}
                  className="fill-fountain"
                  style={{ font: '400 15px "Kalam", cursive' }}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 1.1 + i * 0.1 }}
                >
                  {e.label[0]}
                </motion.text>
              )}
            </g>
          );
        })}
        <motion.text
          className="fill-fountain"
          style={{ font: '400 15px "Kalam", cursive' }}
          transform={`translate(${L.returnLabel[0]} ${L.returnLabel[1]}) rotate(${L.returnLabel[2]})`}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.8 }}
        >
          answer / done
        </motion.text>
      </g>

      {/* boxes */}
      {ids.map((id, i) => {
        const [x, y, w, h] = L.boxes[id];
        const on = active.has(id);
        const isMcp = id === "mcp";
        return (
          <g
            key={id}
            onMouseEnter={() => onHover(id)}
            onMouseLeave={() => onHover(null)}
            className="cursor-default"
          >
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill={on ? "rgba(242,222,107,0.55)" : isMcp ? "rgba(250,247,240,0.95)" : "rgba(250,247,240,0.8)"}
              style={{ transition: "fill 200ms ease" }}
            />
            <g className="text-ink" stroke="currentColor">
              <DrawPath
                d={roughRect(x, y, w, h, 60 + i, 1.6)}
                delay={0.1 + i * 0.1}
                duration={0.9}
                strokeWidth={on || isMcp ? 2.1 : 1.4}
              />
            </g>
            <text
              x={x + 14}
              y={y + h / 2 - 4}
              className="fill-ink"
              style={{ font: '600 15.5px "IBM Plex Sans", sans-serif' }}
            >
              {NODE_TEXT[id][0]}
            </text>
            <text
              x={x + 14}
              y={y + h / 2 + 17}
              className="fill-fountain"
              style={{ font: '400 15px "Kalam", cursive' }}
            >
              {NODE_TEXT[id][1]}
            </text>
          </g>
        );
      })}

      {/* a request making its round trip */}
      {L.edges.map((e, i) => {
        const a = roughArrow(e.from[0], e.from[1], e.to[0], e.to[1], e.bend, 40 + i, 9);
        return (
          <Packet
            key={i}
            d={a.shaft}
            timing={PACKET_TIMING[i]}
            running={running}
            dim={active.size > 0 && !e.link.some((n) => active.has(n))}
          />
        );
      })}

      {/* the bit that's mine */}
      <motion.text
        x={L.mine[0]}
        y={L.mine[1]}
        className="fill-vermilion"
        style={{ font: '700 20px "Kalam", cursive' }}
        transform={`rotate(-6 ${L.mine[0]} ${L.mine[1]})`}
        initial={{ opacity: 0, y: reduce ? 0 : 4 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1.6, duration: 0.4 }}
      >
        {L.mine[2]}
      </motion.text>
    </svg>
  );
}

/* --------------------------------- notes --------------------------------- */

function Note({
  note,
  index,
  on,
  onHover,
}: {
  note: AINote;
  index: number;
  on: boolean;
  onHover: (id: AINote["id"] | null) => void;
}) {
  return (
    <li
      onMouseEnter={() => onHover(note.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(note.id)}
      onBlur={() => onHover(null)}
      tabIndex={note.nodes.length ? 0 : -1}
      className={`relative rounded-[2px] py-4 pl-10 pr-3 transition-colors duration-200 ${
        on ? "bg-[rgba(242,222,107,0.28)]" : ""
      }`}
    >
      <span className="hand absolute left-2 top-3.5 text-[22px] text-vermilion" aria-hidden>
        {String.fromCharCode(97 + index)}.
      </span>
      <h3 className="text-[23px] font-[560] leading-tight tracking-[-0.01em]">{note.title}</h3>
      <p className="mt-1.5 text-[15.5px] leading-relaxed text-ink-muted">{note.body}</p>
      <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12.5px] text-ink">
        {note.metrics.map((m, i) => (
          <Highlight key={m} delay={200 + i * 150}>
            {m}
          </Highlight>
        ))}
      </p>
    </li>
  );
}

/* --------------------------------- section --------------------------------- */

export default function AIWork() {
  const [hoverNote, setHoverNote] = useState<AINote["id"] | null>(null);
  const [hoverNode, setHoverNode] = useState<NodeId | null>(null);

  const activeNodes = new Set<string>(
    hoverNote ? aiNotes.find((n) => n.id === hoverNote)?.nodes ?? [] : hoverNode ? [hoverNode] : [],
  );
  const noteOn = (n: AINote) =>
    hoverNote === n.id || (!!hoverNode && n.nodes.includes(hoverNode));

  return (
    <section id="ai" aria-labelledby="ai-title" className="relative scroll-mt-16 pb-4 pt-16 md:pt-24">
      <div className="page">
        <SectionHeader id="ai-title" index="01" label="AI work" title={aiIntro.title}>
          {aiIntro.body}
        </SectionHeader>

        <Reveal>
          <div className="paper-graph relative rounded-[2px] p-5 shadow-sheet sm:p-8 md:p-10">
            <Tape className="-left-6 -top-3" rotate={-34} />
            <Tape className="-right-3 -top-3 sm:-right-6" rotate={36} />
            {/* fold crease */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-[46%] h-6"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(74,58,34,.07) 45%, rgba(255,255,255,.5) 52%, transparent)",
              }}
            />

            <div className="relative grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-10">
              {/* on wide screens the diagram stays put while you read the notes beside it */}
              <div className="lg:sticky lg:top-24 lg:self-start">
                <p className="label mb-4 text-[11.5px]">fig. 2 — the pattern I build (simplified)</p>
                <div className="hidden sm:block">
                  <Diagram layout="wide" active={activeNodes} onHover={setHoverNode} />
                </div>
                <div className="mx-auto max-w-[360px] sm:hidden">
                  <Diagram layout="tall" active={activeNodes} onHover={setHoverNode} />
                </div>
              </div>

              <ol className="m-0 list-none space-y-1 p-0">
                {aiNotes.map((n, i) => (
                  <Note key={n.id} note={n} index={i} on={noteOn(n)} onHover={setHoverNote} />
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </div>

      {/* hand-drawn divider */}
      <div className="page mt-16 md:mt-24">
        <HandRule seed={99} />
      </div>
    </section>
  );
}
