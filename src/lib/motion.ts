/*
 * Page-wide motion plumbing: Lenis smooth scrolling and pointer parallax.
 * Both are client-only (effects), off under reduced motion, and never re-render React.
 */
import { useEffect, useState, type RefObject } from "react";
import type Lenis from "lenis";

/* ------------------------------------------------------------ smooth scroll */

let lenis: Lenis | null = null;
/** The running Lenis instance, if smooth scrolling is on (dialogs pause it). */
export const getLenis = () => lenis;

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dead = false;
    void import("lenis").then(({ default: L }) => {
      if (dead) return;
      lenis = new L({ autoRaf: true, lerp: 0.11, anchors: { offset: -76 } });
    });
    return () => {
      dead = true;
      lenis?.destroy();
      lenis = null;
    };
  }, []);
}

/* --------------------------------------------------------- pointer parallax */

type Layer = { el: HTMLElement; depth: number };
const layers = new Set<Layer>();
let px = 0;
let py = 0;
let tx = 0;
let ty = 0;
let raf = 0;
let listening = false;

function tick() {
  px += (tx - px) * 0.075;
  py += (ty - py) * 0.075;
  for (const l of layers) {
    l.el.style.transform = `translate3d(${(px * l.depth).toFixed(2)}px, ${(py * l.depth).toFixed(2)}px, 0)`;
  }
  raf = Math.abs(tx - px) + Math.abs(ty - py) > 0.0005 ? requestAnimationFrame(tick) : 0;
}

function onMove(e: PointerEvent) {
  tx = (e.clientX / window.innerWidth) * 2 - 1;
  ty = (e.clientY / window.innerHeight) * 2 - 1;
  if (!raf) raf = requestAnimationFrame(tick);
}

/**
 * Moves an element up to `depth` px with the pointer (negative = against it).
 * Only for fine pointers; reduced motion leaves it still.
 */
export function usePointerDepth(ref: RefObject<HTMLElement | null>, depth: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !depth) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const layer = { el, depth };
    layers.add(layer);
    el.style.willChange = "transform";
    if (!listening) {
      window.addEventListener("pointermove", onMove, { passive: true });
      listening = true;
    }
    return () => {
      layers.delete(layer);
      if (!layers.size && listening) {
        window.removeEventListener("pointermove", onMove);
        cancelAnimationFrame(raf);
        raf = 0;
        listening = false;
      }
    };
  }, [ref, depth]);
}

/* ------------------------------------------------------------- media query */

/** false on the server and the first client pass, so SSR markup matches. */
export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** true after hydration — for effects that must not change the server markup. */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
