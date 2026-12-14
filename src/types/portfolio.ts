export interface Link {
  label: string;
  href: string;
}

export interface ProofPoint {
  /** The number, big */
  value: string;
  /** What it means, in plain words (full sentence; read by screen readers) */
  label: string;
  /** The same, short enough for a tile */
  short: string;
  /** Whose / where, e.g. "Team MCP server" */
  tag: string;
}

export interface AINote {
  id: "mcp" | "translation" | "agents" | "product";
  title: string;
  /** One line on the card */
  short: string;
  /** The full note, unfolded on demand */
  body: string;
  metrics: string[];
  /** Which diagram nodes light up when this note is hovered */
  nodes: string[];
}

/** Project names used as evidence chips across the site. */
export type ProjectTag = "Fast GiG" | "MuMR" | "Rankek" | "Canva × Nova" | "ThoughtWorks" | "OSS";

export interface CaseStudy {
  id: string;
  title: string;
  context: string;
  /** What it is, in one line */
  tagline: string;
  /** Key facts as chips on the card */
  headline: string[];
  problem: string;
  built: string;
  outcome: string;
  stack: string[];
  stamp: "IN PRODUCTION" | "SHIPPED" | "DELIVERED" | "BUILT SOLO" | "OPEN SOURCE";
  /** A second, smaller stamp (e.g. PRE-LAUNCH) */
  stamp2?: string;
  ai: boolean;
  links?: Link[];
}

/** A before → after fix: the "I leave it better than I found it" log. */
export interface Revision {
  project: ProjectTag;
  area: string;
  before: string;
  after: string;
}

/** One habit for spending fewer tokens, with where it's used. */
export interface TokenHabit {
  title: string;
  body: string;
  usedIn: ProjectTag[];
}

export interface RoleGroup {
  /** e.g. "FastCo · Fast GiG" */
  client: string;
  when?: string;
  bullets: string[];
}

export interface Role {
  id: string;
  company: string;
  title: string;
  location: string;
  /** Short handwritten date for the margin, e.g. "Aug '22 → now" */
  when: string;
  summary: string;
  /** Key facts as chips on the timeline panel */
  highlights: string[];
  bullets?: string[];
  /** Client engagements, for consultancy roles */
  groups?: RoleGroup[];
  stack: string[];
}

export interface Tool {
  name: string;
  /** Projects where this shows up in my own work */
  usedIn?: ProjectTag[];
}

export interface ToolGroup {
  name: string;
  items: Tool[];
}
