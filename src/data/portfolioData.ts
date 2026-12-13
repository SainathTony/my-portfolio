import type {
  AINote,
  CaseStudy,
  Link,
  ProofPoint,
  Revision,
  Role,
  TokenHabit,
  ToolGroup,
} from "../types/portfolio";

/*
 * All copy and facts live here. Every claim traces to one of two sources:
 *   [résumé]  the résumé (Aug 2026)
 *   [repo]    verified in the codebase (path noted), Dec 2026
 * Change numbers here only — nothing else hard-codes facts.
 *
 * Wording rules (agreed with Sainath):
 * - Fast GiG's MCP server and agent layer were TEAM work: use "on the team that built…".
 *   "I owned/built" only for work git shows as his.
 * - Rankek is a named solo build, "in my own time". Never "founder"; no users, revenue,
 *   Play Store or "AI-personalised" claims (personalisation is a rule engine).
 * - MuMR: don't claim the Redis queue manager, Opera streaming or the outbox code.
 */

export const person = {
  name: "Sainath Bottupally",
  shortName: "Sainath B.",
  eyebrow: "Sainath Bottupally · Senior full-stack engineer · Applied AI · Hyderabad, India",
  email: "bottupallysainath@gmail.com",
  location: "Hyderabad, India · IST (UTC+5:30)",
  openTo: "Open to remote roles, worldwide",
};

export const links = {
  resume:
    "https://drive.google.com/file/d/1eZ0X_i9QIbf9XBKVugUZiW33elsk08fI/view?usp=share_link",
  linkedin: "https://www.linkedin.com/in/sainath-bottupally-754636156/",
  github: "https://github.com/SainathTony",
} satisfies Record<string, string>;

export const hero = {
  headlineStart: "I build AI agents into products that",
  headlineCircled: "already have users",
  marginNote: "not demos.",
  sub: "Six years of production engineering at ThoughtWorks and Everest Engineering. Lately: LLM pipelines, MCP tools and multi-agent workflows wired into real systems — with token budgets, tests and on-call habits attached.",
};

export const proofPoints: ProofPoint[] = [
  // [résumé] team outcome
  { value: "10+ hrs", label: "saved per engineer, per week, by the MCP server my team built" },
  // [résumé] team outcome
  { value: "40%", label: "ops efficiency gain on Fast GiG from the team's AI automation + infra" },
  // [repo] fastroster-bootstrap/i18n/languages.js (EN, MS, TA, ZH); i18n used in auth, company_outlet,
  // cron, helper, job, attendance, timesheet, transaction + web; job-translation.js is his
  { value: "4 langs", label: "across 6 services, via an LLM translation pipeline I owned" },
  // [repo] rankek-official-data/README.md: 15,492 + 10,759 + 2,443 + 280 = 28,974
  { value: "~29k", label: "exam questions, built with LLM agents, on a product I build solo" },
  // [résumé]
  { value: "2.5 wks", label: "to deliver the Canva × Amazon Nova app" },
  // [résumé]
  { value: "99.9%", label: "transaction success on high-volume systems at ThoughtWorks" },
];

/** The "recruiter in 30 seconds" catalog card under the hero. */
export const tldr: [label: string, value: string][] = [
  ["Role", "Senior full-stack engineer · applied AI"],
  ["Experience", "6 years · ThoughtWorks → Everest Engineering"],
  ["Core", "TypeScript / Node.js · Java / Spring Boot · React · AWS · LLM agents & MCP"],
  ["Based", "Hyderabad, India · IST (UTC+5:30)"],
  ["Open to", "Remote roles, worldwide"],
];

/* -------------------------------- AI work -------------------------------- */

export const aiIntro = {
  title: "I start with the plumbing.",
  body: "Most AI features break in the wiring between the model and real systems. I come from backends and on-call rotations, so I give the model real systems to work with first, then make it hold up like any other production service.",
};

export const aiNotes: AINote[] = [
  {
    // [résumé] metrics; [repo] fastroster_mcp_server — his tools: gigger cohorts, deployment status, company stats
    id: "mcp",
    title: "MCP servers & agents",
    body: "On the team that built Fast GiG's MCP server and agent layer, so LLMs read internal data and run admin workflows themselves. I added the tools for gigger cohorts, deployment status and company stats.",
    metrics: ["10+ hrs / engineer / week (team)", "25% less context-switching"],
    nodes: ["mcp", "data", "workflows"],
  },
  {
    // [repo] fastroster_job/services/job-translation.js, fastroster-bootstrap/services/translator.js,
    // fastroster_cron/cron-processors/translation-sweeper.js; web catalog 5,313 keys
    id: "translation",
    title: "LLM translation pipeline",
    body: "I owned Fast GiG's move to four languages: an event-driven translation pipeline across six services and the web app, with retries, a sweeper for stuck jobs, and a hash check so unchanged text is never paid for twice.",
    metrics: ["EN · MS · TA · ZH", "5,313 UI strings"],
    nodes: ["agent", "services"],
  },
  {
    // [repo] rankek-official-data/mind-loom-pdf-agent/.../orchestrator/workflow.py, pdf/router.py
    id: "agents",
    title: "Multi-agent pipelines",
    body: "On Rankek, which I build solo, four agents turn past exam papers into questions: extract, verify, explain, render-check. Each agent picks its own model, and anything doubtful goes to a human.",
    metrics: ["~29k questions", "4 agents · per-agent models"],
    nodes: ["agent", "workflows"],
  },
  {
    // [résumé]
    id: "product",
    title: "AI inside the product",
    body: "A Canva app powered by Amazon Nova that does object replacement and image editing inside the design flow.",
    metrics: ["90% detection accuracy", "delivered in 2.5 weeks"],
    nodes: [],
  },
];

/* ---------------------------- AI, on a budget ---------------------------- */

export const budgetIntro = {
  title: "AI, on a budget.",
  body: "I use a lot of AI, in the products and in how I build them. The habit that matters is spending tokens like they're my own: don't call a model you don't need, and never call it twice for the same thing.",
};

export const tokenHabits: TokenHabit[] = [
  {
    // [repo] job-translation.js: source_hash per field; re-translate only when sourceHash(text) changes
    title: "Never pay for the same sentence twice.",
    body: "Every source text carries a hash. If it hasn't changed, it isn't re-translated.",
    usedIn: ["Fast GiG"],
  },
  {
    // [repo] fastroster-bootstrap/services/translator.js — all target languages per item in one request
    title: "One request, every language.",
    body: "All target languages for an item go out in a single call, not one call per language.",
    usedIn: ["Fast GiG"],
  },
  {
    // [repo] mind-loom-pdf-agent/pdf/router.py — text vs 300-dpi vision per page
    title: "Cheap path first.",
    body: "PDF pages go through plain text extraction. Only pages without enough text are sent to a vision model.",
    usedIn: ["Rankek"],
  },
  {
    // [repo] rankek-shorts/workflows/topic-script.js; mind-loom-pdf-agent/config/default.yaml
    title: "The right model for each job.",
    body: "Sonnet reviews, Opus writes, and each agent in a pipeline picks its own provider.",
    usedIn: ["Rankek"],
  },
  {
    // [repo] rankek-shorts/scripts/studio-runner.mjs (--max-budget-usd, cost per job);
    // fastroster: per-job AI allowance + Redis per-user rate limit
    title: "Every agent gets a budget.",
    body: "Headless agent runs are capped in dollars and costed per job. Product features get per-job allowances and per-user rate limits.",
    usedIn: ["Rankek", "Fast GiG"],
  },
  {
    // [repo] mathematics_rewriter.py (Playwright render check), question_bank validators, needs_review.json
    title: "Check with code, not another prompt.",
    body: "Rendered maths, schemas and validators catch bad output deterministically. Only the doubtful cases reach a human.",
    usedIn: ["Rankek"],
  },
];

/** How I build with coding agents. [repo] MuMR skills/bmad-agent-sai, Rankek .specify, fastroster Co-Authored-By commits */
export const devLoop = {
  title: "How I ship with coding agents",
  steps: ["Spec", "Tests first", "Agent writes code", "Checks run", "I review every diff"],
  evidence:
    "Custom BMAD agents on MuMR (a TDD developer agent with a coverage check), Spec Kit and a project constitution on Rankek, Claude-co-authored commits on Fast GiG that ship with their tests, and bmad-jira-sync to keep specs and the board in step.",
};

/* ------------------------------- Case studies ------------------------------ */

export const caseStudies: CaseStudy[] = [
  {
    id: "fastgig",
    title: "Fast GiG",
    context: "Gig-work platform · Singapore & Malaysia · FastCo, via Everest",
    problem:
      "Workers on a two-market gig platform read Malay, Tamil and Chinese, but the product spoke English. And its internal data had to be reachable by LLM agents, not only by people.",
    built:
      "I owned the multi-language rollout end to end: an event-driven LLM translation pipeline across six services and the web app that never pays to translate the same text twice. On the team behind the MCP server and agent layer, I added tools for gigger cohorts, deployment status and company stats. I also rebuilt bulk shift creation as async Shift Blueprints and added PERKESO IC verification.",
    outcome:
      "Four languages across six services and 5,313 UI strings. The team's AI automation and infra work lifted operational efficiency by 40%.",
    stack: ["Node.js", "MongoDB", "Redis Streams", "BullMQ", "React", "i18next", "LLM translation", "MCP"],
    stamp: "IN PRODUCTION",
    ai: true,
    links: [{ label: "fastgig.sg", href: "https://www.fastgig.sg" }],
  },
  {
    // [repo] mumr-service: migrations/1666872042927-enable-multi-tenancy-by-rls.ts, pms/middleware/hconnect,
    // pms/cron.queue.service.ts, pms/pms-event.queue.service.ts, pms/middleware/common/event-context.ts;
    // mumr-infra quicksight-reports. Top contributor since Jun 2025 in all three repos.
    id: "mumr",
    title: "MuMR Housekeeping",
    context: "Hotel housekeeping SaaS · multi-tenant",
    problem:
      "Housekeeping depends on data that lives in property management systems, and every hotel runs a different one.",
    built:
      "Led development through the full lifecycle: Postgres row-level-security multi-tenancy, PMS integrations mapped to one event model (I created H-Connect; RMS and Mews), cron jobs and webhooks moved onto retrying Redis queues, request IDs traced end to end, and QuickSight analytics on live data.",
    outcome:
      "Running in live hotel operations. Top contributor across the service, UI and infra repos since mid-2025.",
    stack: ["NestJS", "PostgreSQL (RLS)", "Redis", "React PWA", "AWS CDK", "QuickSight"],
    stamp: "IN PRODUCTION",
    ai: false,
  },
  {
    // [repo] mind-loom-specs: service (Spring Boot), rankek-android, rankek-admin-ui, rankek-website, infra (Terraform),
    // mind-loom-pdf-agent; tests: 2,125 backend + 1,298 Android @Test. rankek.com says "Android app · Coming soon".
    id: "rankek",
    title: "Rankek",
    context: "In my own time · Android + AI",
    problem:
      "Students preparing for Telangana and Andhra Pradesh exams practise from scattered PDFs, often not in Telugu.",
    built:
      "The whole stack, alone: a Kotlin/Compose Android app, Spring Boot API, React admin, Next.js site and Terraform on AWS. A four-agent LLM pipeline (extract → verify → explain → render-check) turns past papers into questions, routing each page to text or vision and sending doubtful answers to a human.",
    outcome:
      "About 29,000 questions across four exams, in English and Telugu, with 3,400+ automated tests behind the app. Pre-launch.",
    stack: ["Kotlin", "Jetpack Compose", "Spring Boot", "PostgreSQL", "LangGraph", "Claude · Gemini", "Terraform"],
    stamp: "BUILT SOLO",
    stamp2: "PRE-LAUNCH",
    ai: true,
    links: [{ label: "rankek.com", href: "https://www.rankek.com" }],
  },
  {
    // [résumé]
    id: "canva-nova",
    title: "Canva × Amazon Nova",
    context: "Canva app · generative image editing",
    problem:
      "Bring generative image editing into Canva's design flow instead of a separate tool.",
    built:
      "A Canva app for object replacement and image manipulation, powered by Amazon Nova models.",
    outcome: "Delivered in 2.5 weeks at 90% object-detection accuracy.",
    stack: ["React", "Canva Apps SDK", "Express", "Amazon Nova"],
    stamp: "DELIVERED",
    ai: true,
  },
  {
    // [repo] registry.npmjs.org/bmad-jira-sync (v1.5.0, maintainer sainath_b); used in MUMR/bmad-jira.config.json
    id: "bmad-jira-sync",
    title: "bmad-jira-sync",
    context: "Open source · npm CLI",
    problem:
      "AI-written story specs and the team's board drift apart the moment either one changes.",
    built:
      "A CLI that diffs BMAD epics and stories against saved state and syncs only the changes to Jira or Trello, wired to git hooks so every commit updates the board.",
    outcome: "v1.5.0 on npm. Used on MuMR.",
    stack: ["Node.js", "Jira API", "Trello API", "BMAD", "git hooks"],
    stamp: "OPEN SOURCE",
    ai: false,
    links: [
      { label: "npm", href: "https://www.npmjs.com/package/bmad-jira-sync" },
      { label: "GitHub", href: "https://github.com/SainathTony/bmad-jira-integration" },
    ],
  },
];

export const alsoBuilt: { title: string; note: string; link?: Link }[] = [
  {
    title: "Mindvalley States & NextGen",
    note: "Native Android app with complex animation; UI revamp for NextGen.",
    link: { label: "mindvalleystates.com", href: "https://www.mindvalleystates.com" },
  },
  {
    title: "GAP e-commerce (via ThoughtWorks)",
    note: "User-profile module, financial-data security, legacy-to-modern migration behind feature flags.",
  },
];

/* -------------------------------- Changelog -------------------------------- */

export const changelogIntro = {
  title: "I leave systems better than I found them.",
  body: "Shipping the feature is half the job. These are fixes I chose to make on systems I was responsible for: each one started as something that worked well enough, until it didn't.",
};

export const revisions: Revision[] = [
  {
    // [repo] fastroster_job/services/shift-blueprint-apply.js, shift-blueprint-validation.js (+ tests)
    project: "Fast GiG",
    area: "Bulk shift creation",
    before: "A bad row could leave an employer's roster half-created.",
    after: "Every row is validated before anything is queued, shifts are applied asynchronously, and a redelivered event never creates a duplicate.",
  },
  {
    // [repo] fastroster_attendance/services/schedule_service.js
    project: "Fast GiG",
    area: "Attendance API",
    before: "Large schedules ran the service out of memory.",
    after: "The grouping moved into the MongoDB query, so the database does the heavy lifting instead of the service.",
  },
  {
    // [repo] fastroster_web/src/services/Analytics.service.js (+ test)
    project: "Fast GiG",
    area: "Product analytics",
    before: "Analytics events could carry phone numbers, addresses and locations.",
    after: "Personal data is stripped before any event leaves the app, with tests to keep it that way.",
  },
  {
    // [repo] git blame: ~14.2k of ~27.2k test lines; 41 of 57 web test files
    project: "Fast GiG",
    area: "Test coverage",
    before: "The web app's tests had been dormant since 2023.",
    after: "41 new web test files and ~14k lines of tests across services — about half of all the test code in the platform's repos.",
  },
  {
    // [repo] mumr-service/src/module/pms/cron.queue.service.ts, pms-event.queue.service.ts, common/event-context.ts
    project: "MuMR",
    area: "Scheduled jobs & webhooks",
    before: "Cron work and PMS webhooks ran inline, with no retry when a step failed.",
    after: "Both go through Redis queues with retries and a max-attempts limit, and a request ID follows each event into its consumer.",
  },
  {
    // [repo] rankek-shorts/scripts/studio-runner.mjs, workflows/topic-script.js
    project: "Rankek",
    area: "Agent video pipeline",
    before: "The first pilot cost about 1.5M tokens per topic.",
    after: "A lean mode, a dollar cap on every agent run, and Sonnet/Opus routing by task.",
  },
];

/* -------------------------------- Experience ------------------------------- */

export const roles: Role[] = [
  {
    id: "everest",
    company: "Everest Engineering",
    title: "Software Craftsperson",
    location: "Hyderabad",
    when: "Aug '22 → now",
    summary:
      "Product engineering for global clients. Currently placed with FastCo in Singapore; before that, years on MuMR.",
    groups: [
      {
        client: "FastCo · Fast GiG",
        when: "now",
        bullets: [
          // [repo]
          "Owned the multi-language rollout (English, Malay, Tamil, Chinese) across six services and the web app, on an event-driven LLM translation pipeline with cost controls built in.",
          // [résumé] metrics, team wording
          "On the team that built the MCP server and agent layer that let LLMs read internal data and run admin workflows: 10+ hours saved per engineer per week, 25% less context-switching, and with the Node.js infra work, 40% better operational efficiency. I added the cohort, deployment-status and company-stats tools.",
          // [repo]
          "Rebuilt bulk shift creation as async Shift Blueprints, added PERKESO IC verification for Malaysian workers, and wrote about half of the platform's test code.",
        ],
      },
      {
        client: "MuMR · hotel housekeeping SaaS",
        when: "'22 → '26",
        bullets: [
          // [résumé] led development; [repo] specifics
          "Led development through the full lifecycle: Postgres row-level-security multi-tenancy, PMS integrations (created H-Connect; RMS, Mews), Redis job queues, request tracing and QuickSight analytics. Top contributor across service, UI and infra since mid-2025.",
        ],
      },
      {
        client: "Canva × Amazon Nova",
        bullets: [
          // [résumé]
          "Delivered a Canva app for object replacement and image editing on Amazon Nova in 2.5 weeks, at 90% detection accuracy.",
        ],
      },
    ],
    // [résumé]
    bullets: [
      "Across clients: Splunk and Grafana to tighten observability and cut critical-incident response time.",
    ],
    stack: ["TypeScript", "Node.js", "NestJS", "React", "PostgreSQL", "MongoDB", "Redis", "AWS CDK", "MCP", "LLM agents"],
  },
  {
    id: "thoughtworks",
    company: "ThoughtWorks",
    title: "Application Developer",
    location: "Hyderabad",
    when: "Dec '20 → Aug '22",
    summary: "Backend engineer on GAP's e-commerce platform.",
    bullets: [
      "Built Java / Spring Boot microservices that handled millions of requests during peak traffic seasons; built them test-first and fault-tolerant, with a 99.9% success rate on high-volume transactions.",
      "Cut API latency by 20% by tracing bottlenecks in Splunk and New Relic; on-call work cut incident response time by 35%.",
      "Helped move GAP's user-profile module off a legacy stack behind feature flags and tightened security on financial data; CI/CD work raised deployment frequency by 50%.",
    ],
    stack: ["Java", "Spring Boot", "Microservices", "Splunk", "New Relic", "Jenkins"],
  },
];

export const earlier = {
  when: "2018 → 2020",
  text: "Full-stack intern at DTaiLabs (a hiring platform on Angular, Node.js and MongoDB) and, remotely, at Qualzz in Canada (feedback analytics on Spring Boot and AWS).",
};

export const education = {
  when: "2016 → 2020",
  text: "B.Tech, Computer Science and Engineering — IIIT Basar.",
};

/* --------------------------------- Toolbox --------------------------------- */

export const aiTools: ToolGroup = {
  name: "AI & agents",
  items: [
    { name: "LLM orchestration", usedIn: ["Fast GiG", "Rankek"] },
    { name: "Multi-agent pipelines", usedIn: ["Fast GiG", "Rankek"] },
    { name: "MCP servers", usedIn: ["Fast GiG"] },
    { name: "LangGraph", usedIn: ["Rankek"] },
    { name: "Claude · Gemini · OpenAI · Nova", usedIn: ["Rankek", "Canva × Nova"] },
    { name: "Token budgets & model routing", usedIn: ["Rankek", "Fast GiG"] },
    { name: "Spec-driven agents (BMAD, Spec Kit)", usedIn: ["MuMR", "Rankek", "OSS"] },
    { name: "Prompt engineering", usedIn: ["Fast GiG", "Rankek", "Canva × Nova"] },
  ],
};

export const toolGroups: ToolGroup[] = [
  {
    name: "Languages",
    items: [
      { name: "TypeScript", usedIn: ["MuMR", "Rankek"] },
      { name: "JavaScript", usedIn: ["Fast GiG"] },
      { name: "Java", usedIn: ["Rankek", "ThoughtWorks"] },
      { name: "Kotlin", usedIn: ["Rankek"] },
      { name: "Python", usedIn: ["Rankek"] },
    ],
  },
  {
    name: "Backend",
    items: [
      { name: "Node.js", usedIn: ["Fast GiG", "MuMR"] },
      { name: "NestJS", usedIn: ["MuMR"] },
      { name: "Express", usedIn: ["Fast GiG", "Canva × Nova"] },
      { name: "Spring Boot", usedIn: ["Rankek", "ThoughtWorks"] },
      { name: "Microservices", usedIn: ["Fast GiG", "ThoughtWorks"] },
      { name: "Event-driven (Redis Streams, BullMQ, SQS)", usedIn: ["Fast GiG", "MuMR"] },
      { name: "GraphQL" },
    ],
  },
  {
    name: "Frontend & mobile",
    items: [
      { name: "React", usedIn: ["Fast GiG", "MuMR", "Rankek"] },
      { name: "Next.js", usedIn: ["Rankek"] },
      { name: "Kotlin · Jetpack Compose", usedIn: ["Rankek"] },
      { name: "React Native" },
      { name: "Native Android" },
      { name: "Angular" },
      { name: "PWA", usedIn: ["MuMR", "Fast GiG"] },
    ],
  },
  {
    name: "Data",
    items: [
      { name: "PostgreSQL · row-level security", usedIn: ["MuMR", "Rankek"] },
      { name: "MongoDB", usedIn: ["Fast GiG"] },
      { name: "Redis", usedIn: ["Fast GiG", "MuMR", "Rankek"] },
      { name: "QuickSight", usedIn: ["MuMR"] },
    ],
  },
  {
    name: "Cloud & delivery",
    items: [
      { name: "AWS", usedIn: ["MuMR", "Rankek"] },
      { name: "Terraform", usedIn: ["Rankek"] },
      { name: "AWS CDK", usedIn: ["MuMR"] },
      { name: "Docker", usedIn: ["Fast GiG", "MuMR", "Rankek"] },
      { name: "Kubernetes", usedIn: ["Fast GiG"] },
      { name: "GitHub Actions", usedIn: ["MuMR", "Rankek"] },
      { name: "Jenkins", usedIn: ["ThoughtWorks"] },
    ],
  },
  {
    name: "Reliability & practice",
    items: [
      { name: "TDD", usedIn: ["MuMR", "Rankek", "ThoughtWorks"] },
      { name: "k6 load testing", usedIn: ["Rankek"] },
      { name: "Sentry · OpenTelemetry", usedIn: ["Rankek"] },
      { name: "Splunk · Grafana · New Relic", usedIn: ["ThoughtWorks"] },
      { name: "Spec-driven development", usedIn: ["MuMR", "Rankek"] },
      { name: "System design" },
    ],
  },
];

/* ---------------------------------- About ---------------------------------- */

export const about = {
  paragraphs: [
    "I started at IIIT Basar, then spent nearly two years at ThoughtWorks keeping GAP's e-commerce backends up through peak retail seasons. That's where I learned to care about the unglamorous parts: tests, on-call, logs.",
    "At Everest Engineering I've worked on products that already have users: a multi-tenant hotel platform, MuMR, and now FastCo's gig platform in Singapore and Malaysia, where my work spans an LLM translation pipeline, MCP tools and the quiet fixes that keep a roster from half-saving.",
    "In my own time I'm building Rankek, an exam-prep app for Telugu-speaking students, solo. It keeps my hands on every layer, from Android to Terraform to the agents, and it's where I learned to put a dollar cap on every agent run.",
  ],
  languages: "Telugu is my first language; I also speak Hindi, English and Marathi.",
  askMeAbout: ["MCP servers", "agents on a token budget", "multi-tenant Postgres", "shipping a product solo"],
};

/* --------------------------------- Contact --------------------------------- */

export const contact = {
  title: "Building agents that have to hold up in production?",
  titleEnd: "I'd like to hear about it.",
  body: "Email is the fastest way to reach me. I'm open to remote roles, worldwide.",
};
