/*
 * Interactive paper: a tilt that follows the cursor (with a specular sheen),
 * and a native <dialog> that unfolds like a letter.
 */
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { getLenis } from "../../lib/motion";
import { paperVars, type Hue } from "../../lib/palette";

/* -------------------------------------------------------------------- Tilt */

/**
 * Tilts toward the cursor and lifts a little. Writes CSS variables straight to the
 * element (--rx, --ry, and --sx/--sy/--sheen for a `.sheen` child), so it never re-renders.
 */
export function Tilt({
  children,
  className = "",
  max = 7,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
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
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`tilt ${className}`}
    >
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
      <div
        className="fold-sheet relative max-h-[88svh] overflow-y-auto rounded-[22px] bg-washi shadow-lifted"
        data-lenis-prevent
      >
        <div
          aria-hidden
          className="paper h-3 rounded-t-[22px]"
          style={paperVars(hue)}
        />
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
