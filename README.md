# Sainath Bottupally — portfolio

**Live:** https://sainathtony.github.io/my-portfolio/

A single-page portfolio for a senior full-stack engineer who builds AI into production systems. It is designed as **origami**: colourful folded paper with gradient light, set on stages that move from night to day and back to sunset as you scroll, with parallax depth and one real 3D moment, an agent spec that folds itself into a paper plane.

The page tells most of its story through motion and figures. The detail is still there, in the HTML for search engines and one tap away for readers (unfold, turn over, open the story).

## What's on the page

| Section | What it shows |
|---|---|
| Hero | Headline, the folding paper plane, and six proof points as folded paper tiles |
| 01 · AI work | The pattern I build (people → agent → MCP → real systems), with paper planes carrying the tool calls along the diagram |
| 02 · AI, on a budget | An animated funnel of where tokens *don't* go, six habits as cards that turn over, and the loop I ship coding-agent work with |
| 03 · Work | Five case studies as a sticky stack of coloured sheets; each unfolds into the full story (problem → built → outcome) |
| 04 · Changelog | Fixes on systems I was responsible for: a crumpled "before" that turns into a clean "after" |
| 05 · Experience | Four chapters on a folding screen that opens as you scroll; pick one to unfold it |
| 06–08 | Toolbox (hover a skill to see where I used it), about, contact |

Every claim traces to the résumé or to the codebase it came from; sources are noted next to each fact in [`src/data/portfolioData.ts`](src/data/portfolioData.ts).

## How it's built

- **React 19 + TypeScript + Vite**, styled with **Tailwind CSS 3** on CSS-variable design tokens.
- **Prerendered for SEO.** `src/entry-server.tsx` is rendered at build time and injected into `dist/index.html`, and the client hydrates it. Components are SSR-safe: no `window` during render, same markup on server and first client pass.
- **Origami in code.** Each figure (crane, plane, house, star, pinwheel, cube, boat, envelope, fox) is a set of flat SVG faces shaded from one palette, so a figure can be recoloured or assembled fold by fold. Paper cards use a crease gradient, a folded corner and a cursor-following sheen.
- **Layered parallax.** Scroll-linked layers (framer-motion), a pointer-depth layer for fine pointers, and a slow CSS drift, on top of smooth scrolling with Lenis.
- **One 3D moment, kept off the critical path.** The hero paper plane is plain three.js, lazy-loaded after idle. A dense sheet mesh is folded by rigid rotations about crease axes, and the spec text is painted onto a canvas texture. Rendering pauses off-screen.
- **Motion with manners.** Loops only run while on screen and write positions straight to the DOM, so they never re-render React. Smooth scrolling, parallax and loops are all off under `prefers-reduced-motion`, and every interaction works by keyboard.

## Commands

```bash
yarn dev       # dev server
yarn build     # tsc + client build + SSR build + prerender
yarn preview   # serve the production build
yarn lint      # eslint --fix
yarn deploy    # build + publish dist/ to gh-pages
```
