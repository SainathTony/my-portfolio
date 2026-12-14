# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Single-page portfolio for Sainath Bottupally (senior full-stack engineer, applied AI), built with React 19, TypeScript, Vite and Tailwind CSS 3, deployed to GitHub Pages under `/my-portfolio/`.

The visual identity is **"Origami"**: colourful folded paper with gradient light, set on stages that run night → twilight → dawn → day → mint → dusk → sunset down the page, with layered parallax and one real 3D moment (an agent-spec page that folds itself into a paper plane). Show, don't tell: sections explain through figures and motion, and longer copy sits behind an interaction (unfold panel, card that turns over, story dialog) but stays in the DOM for SEO.

## Development Commands

```bash
yarn dev       # dev server
yarn build     # tsc + client build + SSR build + prerender (scripts/prerender.mjs)
yarn preview   # serve the production build
yarn lint      # eslint --fix
yarn format    # prettier
yarn deploy    # build + publish dist/ to gh-pages
```

## Architecture

- **Prerendering (SEO):** `src/entry-server.tsx` is rendered at build time and injected into `dist/index.html` (`<!--app-html-->`); `src/main.tsx` hydrates it. Keep components SSR-safe: no `window`/`document` during render (use effects), and render the same markup on the server and the first client pass (e.g. detect WebGL in an effect, not in `useState` init). SEO metadata and JSON-LD live in `index.html`.
- `src/App.tsx` — calls `useSmoothScroll()` and composes `Nav` and the sections in order (Hero, AIWork, TokenDiscipline, Work, Changelog, Experience, Toolbox, About, Contact, Footer) inside `MotionConfig reducedMotion="user"`. Section numbers (01–08) are hard-coded in each `SectionHead` (including `Contact.tsx`); renumber them together.
- `src/data/portfolioData.ts` — **all copy and facts**. Every claim must trace to the résumé **or** to verified repo evidence, noted in a comment next to it; change numbers here only. Wording rules at the top of the file are binding: Fast GiG's MCP server/agent layer was team work ("on the team that built…"); Rankek is a named solo build "in my own time" — never "founder", no users/revenue/Play Store claims. The short forms shown on screen (`short`, `tag`, `tagline`, `headline`, `highlights`) only condense the verified long text next to them, never add claims. Types live in `src/types/portfolio.ts`.
- `src/sections/*` — one file per section.
- `src/components/origami/` — the design system:
  - `Section.tsx` — `Section` (a stage background plus an optional folded `FoldEdge` laid over the section above, filled with the stage's own top colour from `TOP_COLOR`; update that map if you change a stage's gradient) and `SectionHead` (paper ribbon index, label, title, lede). Stage class names are a literal map so Tailwind/CSS keeps them.
  - `Figure.tsx` — `Origami` figures (`FIGURES`: plane, crane, house, star, pinwheel, cube, boat, envelope, fox, plus the skill figures butterfly, hex, cup, atom, kite, cloud, elephant, stack, mountains) drawn as flat faces with a tone `t` each and shaded from their hues (a face picks one by index); `assemble` flies the faces in (on scroll, or when `play` turns true), `back` draws the white reverse of the sheet.
  - `Garland.tsx` — the core stack strung across the hero/AI seam (`STACK` in `AIWork.tsx` maps each skill to a figure and hues): a thread per grid cell (4/6/12 columns), figures that drop on their lines and fold in, a damped-pendulum sway (breeze, cursor wind, scroll jostle) in one rAF loop, and a hover/tap turn that shows the paper's back (`.garland-turn`).
  - `Scenery.tsx` — parallax `Layer`, seeded paper `Shards`, drifting `Floater` figures, `CreasePattern`.
  - `Paper.tsx` — `Tilt` (pointer tilt and sheen via CSS variables), `FoldDialog` (native `<dialog>`, pauses Lenis).
- `src/components/ink.tsx` — smaller primitives: `Reveal` (the default entrance), `FoldIn`, `DrawPath`, `HandUnderline`, `Stamp` (`press` = stamps down when in view), `ProjectChips`. Hand marks measure their own box (`src/lib/useBoxSize.ts`) and draw in real pixels (framer's `pathLength` breaks with `vector-effect: non-scaling-stroke`, so don't use that on animated paths). `DrawPath` must always animate *to* `pathLength: 1`, even under reduced motion: SSR can't know the preference, so `initial` may already have set it to 0.
- `src/lib/palette.ts` — the eight paper hues (`PAPER`: light/base/deep each) and `paperVars(hue)`, which sets the `--p-*` variables the `.paper` classes read. `src/lib/motion.ts` — Lenis smooth scroll (lazy chunk, off under reduced motion; use `getLenis()` to stop/start it), `usePointerDepth` (one shared rAF loop, fine pointers only), `useMediaQuery`/`useMounted` (false on the server and the first client pass). `src/lib/useSafeId.ts` — `useId` that is safe in SVG `url(#…)`. `src/lib/sketch.ts` — seeded wobbly-line generators.
- Parallax is three layers: scroll position (framer `useScroll`/`useTransform`), pointer depth, and a slow CSS `.drift`. Looping animations (diagram packets in `AIWork.tsx`, the garland sway, the token funnel and loop ring in `TokenDiscipline.tsx`) run only while in view (`useInView`), never under reduced motion, and write positions to the DOM in `onUpdate` instead of setting React state.
- Above-the-fold hero motion is pure CSS (`.rise`, `.unfold`) so it stays LCP/SSR-safe.
- `src/components/plane/` — the hero 3D:
  - `PaperPlane.tsx` shows an `Origami` plane poster, lazy-loads the scene after idle, crossfades to the canvas, and draws the dashed trail to the tail position the scene reports.
  - `paperPlaneScene.ts` is plain three.js (no R3F). A dense sheet mesh is folded by rigid rotations about crease axes; vertices near creases are snapped onto them so folded edges stay straight. The spec text on the page is painted to a CanvasTexture in `drawSpecTexture`; the back is a sunrise gradient. VSM soft shadows land on an invisible ShadowMaterial "page". Rendering pauses off-screen; reduced motion shows the folded plane static.

## Styling

- Tokens are CSS variables in `src/index.css` mirrored in `tailwind.config.js` (`night`, `washi`, `ink`, `cream`, and the paper hues `coral`, `saffron`, `jade`, `azure`, `violet`, `magenta`, `leaf`, `sky`).
- Stages: `.stage-night`, `.stage-twilight`, `.stage-dawn`, `.stage-day`, `.stage-mint`, `.stage-dusk`, `.stage-sunset`. Keep their glows away from the top and bottom edges so section joins stay seamless.
- Paper: `.paper` (diagonal crease gradient from `paperVars`), `.paper-flat`, `.dogear` (needs `--behind`), `.dogear-cut`, `.sheen`, `.grain`; plus `.flip` cards, `.fold-panel` disclosure, `.fold-dialog`, `.chip`, `.btn-primary`/`.btn-ghost*`, `.ink-sunrise`/`.ink-lagoon` gradient text.
- Fonts (Google Fonts, linked in `index.html`): Fraunces (display), IBM Plex Sans (body), IBM Plex Mono (labels), Kalam (handwritten annotations only — at most one per viewport).
- Don't rotate sheets that carry body text; get the hand-placed feel from offsets, stamps and the figures around them.

## Key Dependencies

React 19, framer-motion (all DOM animation), Lenis (smooth scroll, lazy chunk), three (hero only, lazy chunk), Tailwind CSS 3.
