# Sainath Bottupally — portfolio

**Live:** https://sainathtony.github.io/my-portfolio/

A single-page portfolio for a senior full-stack engineer who builds AI into production systems. It is designed as a **lab notebook**: warm paper, ink, a vermilion pen and fountain-pen blue, hand-drawn marks, and one real 3D moment, an agent spec that folds itself into a paper plane.

## What's on the page

| Section | What it shows |
|---|---|
| Hero | Headline, a receipt of proof points that prints line by line, and a "30-second version" card for recruiters |
| 01 · AI work | The pattern I build (people → agent → MCP → real systems), with ink "tool calls" travelling the diagram |
| 02 · AI, on a budget | Six habits for spending fewer tokens, each tied to the project it comes from, with an animated fig. of where tokens *don't* go |
| 03 · Work | Case studies (problem → built → outcome) for Fast GiG, MuMR, Rankek, Canva × Amazon Nova and an open-source CLI |
| 04 · Changelog | Before → after fixes on systems I was responsible for, struck through and corrected in pen |
| 05–08 | Experience, toolbox (hover a skill to see where I used it), about, contact |

Every claim traces to the résumé or to the codebase it came from; sources are noted next to each fact in [`src/data/portfolioData.ts`](src/data/portfolioData.ts).

## How it's built

- **React 19 + TypeScript + Vite**, styled with **Tailwind CSS 3** on CSS-variable design tokens.
- **Prerendered for SEO.** `src/entry-server.tsx` is rendered at build time and injected into `dist/index.html`, and the client hydrates it. Components are SSR-safe: no `window` during render, same markup on server and first client pass.
- **Hand-drawn, not hand-made.** `src/lib/sketch.ts` generates seeded wobbly lines, boxes, ellipses and arrows, so every mark is deterministic yet never clip-art identical. Marks measure their own box and draw in real pixels.
- **One 3D moment, kept off the critical path.** The hero paper plane is plain three.js, lazy-loaded after idle. A dense sheet mesh is folded by rigid rotations about crease axes, and the spec text is painted onto a canvas texture. Rendering pauses off-screen.
- **Motion with manners.** All DOM animation is framer-motion. Loops (diagram packets, the token funnel) only run while on screen and write positions straight to the DOM, so they never re-render React. Everything is static under `prefers-reduced-motion`.
- **No dark mode, on purpose.** Paper is the identity.

## Commands

```bash
yarn dev       # dev server
yarn build     # tsc + client build + SSR build + prerender
yarn preview   # serve the production build
yarn lint      # eslint --fix
yarn deploy    # build + publish dist/ to gh-pages
```
