import { useLayoutEffect, useRef, useState } from "react";

/**
 * Pixel size of an element. Hand-drawn marks are generated in real pixels:
 * stretching a fixed viewBox distorts the stroke, and framer's pathLength
 * breaks under vector-effect="non-scaling-stroke".
 * Returns null on the server and the first client pass, so SSR markup matches.
 */
export function useBoxSize<T extends Element>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}
