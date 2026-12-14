import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { links, person } from "../data/portfolioData";
import { paperVars, type Hue } from "../lib/palette";
import { getLenis } from "../lib/motion";
import { EASE } from "./ink";
import { Origami } from "./origami/Figure";

const NAV_ITEMS: { id: string; label: string; hue: Hue }[] = [
  { id: "ai", label: "AI work", hue: "violet" },
  { id: "work", label: "Work", hue: "coral" },
  { id: "changelog", label: "Changelog", hue: "jade" },
  { id: "experience", label: "Experience", hue: "magenta" },
  { id: "about", label: "About", hue: "saffron" },
  { id: "contact", label: "Contact", hue: "azure" },
];

function useActiveSection() {
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    const els = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter((el): el is HTMLElement => !!el);
    const seen = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.intersectionRatio);
        let best = "";
        let bestRatio = 0;
        for (const [id, r] of seen) if (r > bestRatio) [best, bestRatio] = [id, r];
        setActive(bestRatio > 0 ? best : "");
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.01, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

/** A rainbow paper strip along the bottom of the bar that fills as you read. */
function Progress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.span
      aria-hidden
      className="absolute inset-x-6 bottom-0 h-[3px] origin-left rounded-full"
      style={{
        scaleX,
        background: "linear-gradient(90deg, #ffc23d, #ff6b4a, #ff5fa2, #a07bff, #5b8cff, #2fd1ae)",
      }}
    />
  );
}

export default function Nav() {
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled && !open;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <nav
        aria-label="Primary"
        className={`relative mx-auto flex h-14 max-w-[1100px] items-center justify-between rounded-full pl-4 pr-2 transition-[background-color,box-shadow,color] duration-500 ease-fold md:pl-5 ${
          solid
            ? "bg-washi/[0.88] text-ink shadow-[0_10px_40px_-14px_rgba(13,14,42,.45)] ring-1 ring-ink/5 backdrop-blur-md"
            : "bg-transparent text-cream"
        }`}
      >
        {solid && <Progress />}
        <a
          href="#top"
          aria-label="Sainath Bottupally — back to top"
          className="flex items-center gap-2.5 font-display text-[21px] italic tracking-[-0.01em]"
          onClick={() => setOpen(false)}
        >
          <Origami name="crane" hues={["coral", "violet"]} className="h-8 w-8" />
          {person.shortName}
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const on = active === item.id;
            return (
              <li key={item.id} className="relative">
                {on && (
                  <motion.span
                    layoutId="nav-paper"
                    aria-hidden
                    className="paper-flat absolute inset-0 rounded-full shadow-paper"
                    style={paperVars(item.hue)}
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                )}
                <a
                  href={`#${item.id}`}
                  className={`relative block rounded-full px-3.5 py-2 text-[14px] font-medium transition-opacity duration-200 lg:px-4 ${
                    on ? "text-ink" : "opacity-75 hover:opacity-100"
                  }`}
                  aria-current={on ? "location" : undefined}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
          <li className="ml-2">
            <a
              href={links.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-semibold text-cream transition-transform duration-200 hover:-translate-y-px"
            >
              Résumé <span aria-hidden>↗</span>
            </a>
          </li>
        </ul>

        <button
          type="button"
          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-semibold md:hidden ${
            solid || open ? "bg-ink text-cream" : "bg-cream/10 text-cream ring-1 ring-cream/25"
          }`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="stage-night fixed inset-0 -z-10 overflow-y-auto px-6 pb-10 pt-24 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul className="space-y-3">
              {NAV_ITEMS.map((item, i) => (
                <motion.li
                  key={item.id}
                  style={{ transformOrigin: "50% 0%", transformPerspective: 800 }}
                  initial={{ opacity: 0, rotateX: -80 }}
                  animate={{ opacity: 1, rotateX: 0 }}
                  transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.04 * i }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className="paper flex h-16 items-center gap-4 rounded-2xl px-5 font-display text-[26px] font-[600] text-ink shadow-glow"
                    style={paperVars(item.hue)}
                  >
                    <span className="font-mono text-[12px] font-medium opacity-60">0{i + 1}</span>
                    {item.label}
                  </a>
                </motion.li>
              ))}
              <li>
                <a
                  href={links.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-16 items-center gap-4 rounded-2xl px-5 font-display text-[24px] text-cream ring-1 ring-cream/20"
                >
                  <span className="font-mono text-[12px] opacity-60">↗</span>
                  Résumé (PDF)
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
