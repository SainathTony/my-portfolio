/*
 * Interactive paper: a tilt that follows the cursor (with a specular sheen),
 * a native <dialog> that unfolds like a letter, and a scrolling paper ribbon.
 */
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { getLenis } from "../../lib/motion";
import { paperVars, type Hue } from "../../lib/palette";

/* -------------------------------------------------------------------- Tilt */

/**
 * Tilts toward the cursor and lifts a little. Writes CSS variables straight to the
 * element (--rx, --ry, and --sx/--sy/--sheen for a `.sheen` child), so it never re-renders.
 */
export function Tilt({ children, className = "", max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const set = (k: string, v: string) => ref.current?.style.setProperty(k, v);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    set("--rx", `${((0.5 - y) * max).toFixed(2)}deg`);
    set("--ry", `${((x - 0.5) * max).toFixed(2)}deg`);
    set("--sx", `${(x * 100).toFixed(1)}%`);
    set("--sy", `${(y * 100).toFixed(1)}%`);
    set("--sheen", "1");
    set("--lift", "1");
  };
  const onLeave = () => {
    set("--rx", "0deg");
    set("--ry", "0deg");
    set("--sheen", "0");
    set("--lift", "0");
  };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`tilt ${className}`}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------- FoldDialog */

/**
 * A modal sheet that unfolds from its top crease. Native <dialog>: focus trap, Esc and
 * the top layer for free. Closed, its content is still in the prerendered HTML.
 */
export function FoldDialog({
  open,
  onClose,
  labelledBy,
  hue,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  hue: Hue;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      getLenis()?.stop();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="fold-dialog"
      aria-labelledby={labelledBy}
      onClose={() => {
        getLenis()?.start();
        onClose();
      }}
      // a click on the backdrop lands on the <dialog> itself
      onClick={(e) => e.target === e.currentTarget && onClose()}
      data-lenis-prevent
    >
      <div className="fold-sheet relative max-h-[88svh] overflow-y-auto rounded-[22px] bg-washi shadow-lifted" data-lenis-prevent>
        <div aria-hidden className="paper h-3 rounded-t-[22px]" style={paperVars(hue)} />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-6 grid h-10 w-10 place-items-center rounded-full bg-ink/5 text-[20px] text-ink transition-colors hover:bg-ink/10"
          aria-label="Close"
        >
          ×
        </button>
        {children}
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------------ Ribbon */

/** A strip of paper with words running along it. Decorative: the same words are on the page as text. */
export function Ribbon({
  items,
  hue,
  rotate = -2,
  reverse = false,
  dur = 50,
  className = "",
  tone = "ink",
}: {
  items: string[];
  hue: Hue;
  rotate?: number;
  reverse?: boolean;
  dur?: number;
  className?: string;
  tone?: "ink" | "cream";
}) {
  const row = [...items, ...items];
  return (
    <div aria-hidden className={`relative -mx-[6vw] ${className}`} style={{ transform: `rotate(${rotate}deg)` }}>
      <div className="paper-flat overflow-hidden py-3 shadow-lifted md:py-4" style={paperVars(hue)}>
        <div
          className={`${reverse ? "marquee-rev" : "marquee"} flex w-max whitespace-nowrap`}
          style={{ "--dur": `${dur}s` } as CSSProperties}
        >
          {row.map((t, i) => (
            <span
              key={i}
              className={`flex items-center gap-6 pr-6 font-display text-[20px] font-[600] tracking-[-0.01em] md:text-[26px] ${
                tone === "cream" ? "text-cream" : "text-ink"
              }`}
            >
              {t}
              <svg viewBox="0 0 20 20" className="h-4 w-4 opacity-70" aria-hidden>
                <path d="M10 0 L13 7 L20 10 L13 13 L10 20 L7 13 L0 10 L7 7 Z" fill="currentColor" />
              </svg>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
