import { person } from "../data/portfolioData";

export default function Footer() {
  return (
    <footer className="sheet relative -mt-px pb-10" style={{ boxShadow: "none" }}>
      <div className="page pb-5">
        <p className="m-0 max-w-[90ch] text-[14px] leading-relaxed text-ink-muted">
          {person.name} (Bottupally Sainath) is a senior full-stack developer in Hyderabad, India, building
          production web apps and AI features with React, Node.js, TypeScript, Java / Spring Boot, Kotlin, AWS,
          LLM agents and MCP servers. Previously at ThoughtWorks; now at Everest Engineering, placed with FastCo.
          Open to remote roles worldwide.
        </p>
      </div>
      <div className="page flex flex-col gap-3 border-t border-dashed border-ink/20 pt-6 font-mono text-[11.5px] text-ink-muted md:flex-row md:items-center md:justify-between">
        <p className="m-0">
          © {__BUILD_DATE__.slice(-4)} {person.name} · last updated {__BUILD_DATE__}
        </p>
        <p className="m-0">
          Set in Fraunces, IBM Plex &amp; Kalam. Paper generated, not scanned. React + Three.js.
        </p>
      </div>
    </footer>
  );
}
