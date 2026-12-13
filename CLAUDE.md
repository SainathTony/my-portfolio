# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Single-page portfolio for Sainath Bottupally (senior full-stack engineer, applied AI), built with React 19, TypeScript, Vite and Tailwind CSS 3, deployed to GitHub Pages under `/my-portfolio/`.

The visual identity is **"Lab Notebook"**: warm paper, ink, vermilion and fountain-pen blue, with hand-drawn marks and one real 3D moment (an agent-spec page that folds itself into a paper plane). There is intentionally **no dark mode** — paper is the identity.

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
- `src/App.tsx` — composes `Nav` and the sections in order (Hero, AIWork, TokenDiscipline, Work, Changelog, Experience, Toolbox, About, Contact, Footer) inside `MotionConfig reducedMotion="user"`. Section numbers (01–08) are hard-coded in each `SectionHeader` and in `Contact.tsx`; renumber them together.
- `src/data/portfolioData.ts` — **all copy and facts**. Every claim must trace to the résumé **or** to verified repo evidence, noted in a comment next to it; change numbers here only. Wording rules at the top of the file are binding: Fast GiG's MCP server/agent layer was team work ("on the team that built…"); Rankek is a named solo build "in my own time" — never "founder", no users/revenue/Play Store claims. Types live in `src/types/portfolio.ts`.
- `src/sections/*` — one file per section.
- `src/components/ink.tsx` — paper/ink primitives: `Reveal` (the single entrance animation), `Highlight` (highlighter, metrics only), `HandCircle`, `HandUnderline`, `DrawPath`, `Stamp` (`press` = stamps down when in view), `Tape`, `SectionHeader`, `TickBox`, `Strike` (pen strike-through, multi-line safe), `HandRule`, `ProjectChips`. Hand marks measure their own box (`src/lib/useBoxSize.ts`) and draw in real pixels (framer's `pathLength` breaks with `vector-effect: non-scaling-stroke`, so don't use that on animated paths). `DrawPath` must always animate *to* `pathLength: 1`, even under reduced motion: SSR can't know the preference, so `initial` may already have set it to 0.
- Looping animations (diagram packets in `AIWork.tsx`, the token funnel in `TokenDiscipline.tsx`) run only while in view (`useInView`), never under reduced motion, and write positions to the DOM in `onUpdate` instead of setting React state.
- Hero receipt "prints" via the pure-CSS `.print` keyframe (stepped translate inside an `overflow-hidden` slot) so it stays LCP/SSR-safe like `.rise`.
- `src/lib/sketch.ts` — seeded generators for wobbly lines, boxes, ellipses, arrows and squiggles (deterministic per seed).
- `src/components/plane/` — the hero 3D:
  - `PaperPlane.tsx` shows a hand-drawn SVG poster, lazy-loads the scene after idle, crossfades to the canvas, and draws the dashed pencil trail to the tail position the scene reports.
  - `paperPlaneScene.ts` is plain three.js (no R3F). A dense sheet mesh is folded by rigid rotations about crease axes; vertices near creases are snapped onto them so folded edges stay straight. The spec text on the page is painted to a CanvasTexture in `drawSpecTexture`. VSM soft shadows land on an invisible ShadowMaterial "page". Rendering pauses off-screen; reduced motion shows the folded plane static.
- `src/components/TiltCard.tsx` — CSS-3D hover tilt for index cards.

## Styling

- Tokens are CSS variables in `src/index.css` mirrored in `tailwind.config.js` (`paper`, `ink`, `vermilion`, `fountain`, `highlight`, …).
- Paper types are component classes: `.sheet`, `.paper-dots`, `.paper-graph`, `.paper-ruled` (+ `.ruled-offset`), `.index-card`, `.tape`, `.hl`, `.curl`.
- Fonts (Google Fonts, linked in `index.html`): Fraunces (display), IBM Plex Sans (body), IBM Plex Mono (labels), Kalam (handwritten annotations only — at most one per viewport).
- Don't rotate sheets that carry body text; get the hand-placed feel from tape, stamps and small offsets.

## Key Dependencies

React 19, framer-motion (all DOM animation), three (hero only, lazy chunk), Tailwind CSS 3.
