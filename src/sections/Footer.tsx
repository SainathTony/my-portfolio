import { person } from "../data/portfolioData";
import { Origami } from "../components/origami/Figure";

export default function Footer() {
  return (
    // continues the base colour at the bottom of the contact section
    <footer className="relative bg-[#231650] pb-10 pt-12 text-cream-muted">
      <div className="page">
        <div className="flex items-start gap-4">
          <Origami name="crane" hues={["coral", "violet"]} className="mt-1 h-9 w-9 shrink-0" />
          <p className="m-0 max-w-[92ch] text-[14px] leading-relaxed">
            {person.name} (Bottupally Sainath) is a senior full-stack developer in Hyderabad, India, building production web apps
            and AI features with React, Node.js, TypeScript, Java / Spring Boot, Kotlin, AWS, LLM agents and MCP servers. Previously at
            ThoughtWorks; now at Everest Engineering, placed with FastCo. Open to remote roles worldwide.
          </p>
        </div>
      </div>
      <div className="page mt-8 flex flex-col gap-3 border-t border-cream/10 pt-6 font-mono text-[11.5px] text-cream-faint md:flex-row md:items-center md:justify-between">
        <p className="m-0">
          © {__BUILD_DATE__.slice(-4)} {person.name} · last updated {__BUILD_DATE__}
        </p>
        <p className="m-0">Set in Fraunces &amp; IBM Plex. Every fold generated in code. React, framer-motion &amp; Three.js.</p>
      </div>
    </footer>
  );
}
