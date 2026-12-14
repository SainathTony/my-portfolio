import { aiTools, toolGroups } from "../data/portfolioData";
import type { Tool } from "../types/portfolio";
import { paperVars, type Hue } from "../lib/palette";
import { FoldIn } from "../components/ink";
import { Origami, type FigureName } from "../components/origami/Figure";
import { Section, SectionHead } from "../components/origami/Section";
import { Floater, Shards } from "../components/origami/Scenery";

/**
 * One skill, as a chip. Hover or focus shows where it appears in my own work; the note
 * stays in the DOM, so screen readers and crawlers get it too ("Kotlin — used in Rankek").
 */
function Skill({ tool, tone }: { tool: Tool; tone: "dark" | "paper" }) {
  return (
    <li
      tabIndex={tool.usedIn ? 0 : undefined}
      className={`tool inline-flex items-center rounded-full px-3 py-1.5 text-[14px] font-medium leading-tight ${
        tone === "dark" ? "bg-white/[0.08] text-cream ring-1 ring-white/15" : "bg-white/60 text-ink ring-1 ring-ink/10"
      } ${tool.usedIn ? "cursor-default" : ""}`}
    >
      {tool.name}
      {tool.usedIn && (
        <span className="tool-note">
          <span className="sr-only"> — </span>used in · {tool.usedIn.join(" · ")}
        </span>
      )}
    </li>
  );
}

const GROUP_LOOK: { hue: Hue; figure: FigureName; hues: Hue[] }[] = [
  { hue: "saffron", figure: "envelope", hues: ["coral", "violet"] },
  { hue: "coral", figure: "cube", hues: ["saffron", "violet"] },
  { hue: "sky", figure: "plane", hues: ["violet", "magenta"] },
  { hue: "jade", figure: "house", hues: ["azure", "saffron"] },
  { hue: "violet", figure: "boat", hues: ["saffron", "coral"] },
  { hue: "leaf", figure: "star", hues: ["coral", "saffron"] },
];

export default function Toolbox() {
  return (
    <Section id="toolbox" stage="day" edge flip labelledBy="toolbox-title" className="pb-24 pt-20 md:pb-32 md:pt-28">
      <Floater name="pinwheel" hues={["coral", "saffron", "jade", "violet"]} className="right-[4%] top-[5%] hidden md:block" size={60} depth={14} scroll={100} rotate={-10} />

      <div className="page relative">
        <SectionHead id="toolbox-title" index="06" label="Toolbox" title="What I reach for." lede="Hover or focus a skill to see where it shows up in my own work." hue="sky" />

        <div className="grid gap-5 lg:grid-cols-3">
          <FoldIn className="lg:row-span-3">
            <div className="stage-night relative h-full overflow-hidden rounded-[28px] p-7 shadow-lifted sm:p-8">
              <Shards seed={61} count={6} hues={["violet", "magenta", "azure"]} size={[30, 70]} scroll={30} depth={10} opacity={0.5} />
              <div className="relative">
                <Origami name="crane" hues={["coral", "saffron"]} assemble className="h-24 w-24 drop-shadow-[0_18px_22px_rgba(0,0,0,.45)]" />
                <h3 className="mt-5 text-[30px] font-[620] leading-tight tracking-[-0.02em] text-cream">{aiTools.name}</h3>
                <p className="hand mt-1 text-[20px] text-saffron">start here ↓</p>
                <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
                  {aiTools.items.map((t) => (
                    <Skill key={t.name} tool={t} tone="dark" />
                  ))}
                </ul>
              </div>
            </div>
          </FoldIn>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2 lg:row-span-3">
            {toolGroups.map((g, i) => {
              const look = GROUP_LOOK[i % GROUP_LOOK.length];
              return (
                <FoldIn key={g.name} delay={(i % 2) * 0.08}>
                  <div className="paper dogear relative h-full rounded-[24px] p-6 text-ink shadow-paper" style={paperVars(look.hue, "#fbf7f0")}>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[22px] font-[620] tracking-[-0.015em]">{g.name}</h3>
                      <Origami name={look.figure} hues={look.hues} className="mr-6 h-10 w-10 shrink-0" />
                    </div>
                    <div className="mt-4">
                      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                        {g.items.map((t) => (
                          <Skill key={t.name} tool={t} tone="paper" />
                        ))}
                      </ul>
                    </div>
                  </div>
                </FoldIn>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
