import type {
  ExperienceRecord,
  GuestbookEntryRecord,
  MessageRecord,
  ProfileRecord,
  ProjectRecord,
  SkillRecord,
} from "@/types/portfolio";

const now = new Date().toISOString();

export const DEFAULT_SKILLS: SkillRecord[] = [
  { id: "skill_nextjs", name: "Next.js & React", tint: "#C8FF2E" },
  { id: "skill_ts", name: "TypeScript", tint: "#4F8CFF" },
  { id: "skill_mongo", name: "MongoDB & Data", tint: "#2EE59D" },
  { id: "skill_three", name: "Three.js & WebGL", tint: "#FF6B35" },
  { id: "skill_api", name: "APIs & Auth", tint: "#F4C430" },
  { id: "skill_ui", name: "Tailwind & UI Craft", tint: "#38BDF8" },
  { id: "skill_deploy", name: "Deploy & Scale", tint: "#E879F9" },
];

export const DEFAULT_EXPERIENCE: ExperienceRecord[] = [
  {
    id: "exp_independent",
    role: "Independent Full-Stack & 3D Engineer",
    company: "Sk Jasir Studio",
    period: "2024 — Present",
    location: "India · Remote Worldwide",
    summary:
      "Partnering with product teams and founders to architect end-to-end Next.js platforms, MongoDB data pipelines, and interactive Three.js web experiences.",
    highlights: [
      "Shipped production Next.js + MongoDB SaaS & commerce platforms with custom CMS consoles",
      "Engineered 60fps instanced WebGL scenes and physical shader interactions across mobile & desktop",
    ],
  },
  {
    id: "exp_fullstack",
    role: "Full-Stack Product Developer",
    company: "Product & Systems Builds",
    period: "2022 — 2024",
    location: "Remote",
    summary:
      "Built multi-tenant web applications, high-reliability REST & webhook APIs, and strict TypeScript design systems focused on performance and clarity.",
    highlights: [
      "Designed atomic MongoDB schemas, indexing strategies, and HttpOnly cookie auth pipelines",
      "Delivered sub-second interactive dashboards and clean CI/CD deployment workflows",
    ],
  },
];

export const SEED_GUESTBOOK: GuestbookEntryRecord[] = [
  {
    id: "gb_seed_1",
    name: "Aarav Mehta",
    role: "Design Engineer",
    message:
      "The 3D pillar field reacting to every click and the CAD wireframe mode are seriously sharp.",
    accentColor: "#C8FF2E",
    approved: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: "gb_seed_2",
    name: "Nadia Chen",
    role: "Product Lead · Remote",
    message:
      "Clean engineering end-to-end — rare to see both strong backend craft and tactile WebGL polish.",
    accentColor: "#4F8CFF",
    approved: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
  },
];

export const DEFAULT_PROFILE: ProfileRecord = {
  name: "Sk Jasir",
  role: "Full-Stack Developer",
  tagline:
    "Full-stack developer building fast Next.js web apps, MongoDB backends, and interactive 3D interfaces.",
  bio: "I build complete web products from database modeling and API design down to responsive React and WebGL interfaces. Clean TypeScript, fast MongoDB queries, and UI people actually remember.",
  location: "India · Remote Worldwide",
  availabilityStatus: "available",
  availabilityLabel: "Available for work",
  email: "hello@skjasir.dev",
  githubUrl: "https://github.com/skjasir",
  linkedinUrl: "https://linkedin.com/in/skjasir",
  xUrl: "https://x.com/skjasir",
  resumeUrl: "",
  yearsExperience: "4+",
  skills: DEFAULT_SKILLS,
  experience: DEFAULT_EXPERIENCE,
  updatedAt: now,
};

export const SEED_PROJECTS: ProjectRecord[] = [
  {
    id: "proj_aether_ledger",
    title: "Aether Ledger",
    slug: "aether-ledger",
    subtitle: "Real-Time Settlement & Webhook Orchestration Engine",
    category: "Full-Stack",
    year: "2026",
    role: "Lead Full-Stack Architect",
    client: "Fintech Infrastructure",
    summary:
      "Multi-tenant settlement engine processing idempotent webhook pipelines, real-time ledger reconciliation, and audit-grade financial streams with sub-40ms API response times.",
    challenge:
      "Legacy billing pipelines dropped webhooks under burst traffic and lacked deterministic replay tooling, forcing manual ledger reconciliation every week.",
    architecture:
      "Built on Next.js App Router, TypeScript, and MongoDB Change Streams paired with transactional write locks, exponential dead-letter queues, and a zero-lag operational cockpit.",
    highlights: [
      "99.98% delivery reliability across burst webhook queues with deterministic replay",
      "Double-entry MongoDB ledger schema with atomic multi-document transactions",
      "Real-time anomaly telemetry streamed via server-sent events to operators",
    ],
    techStack: ["Next.js", "TypeScript", "MongoDB", "Node.js", "Tailwind CSS", "Redis"],
    coverImage: "",
    galleryImages: [],
    liveUrl: "https://aether-ledger.demo",
    repoUrl: "https://github.com/skjasir/aether-ledger",
    accentColor: "#FF4D1C",
    featured: true,
    published: true,
    order: 1,
    views: 42,
    pulses: 14,
    demoClicks: 19,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "proj_kinetix_spatial",
    title: "Kinetix Atelier",
    slug: "kinetix-atelier",
    subtitle: "Interactive 3D Product Configurator & Shader Pipeline",
    category: "3D / WebGL",
    year: "2026",
    role: "Creative Engineer & Full-Stack",
    client: "Industrial Design Studio",
    summary:
      "Browser-native 3D material studio allowing industrial designers to inspect bespoke anodized metals, glass refraction, and lighting rigs in real time with persisted scene snapshots.",
    challenge:
      "High-poly studio renders required offline desktop software, slowing client feedback cycles from hours to days.",
    architecture:
      "Engineered a React Three Fiber viewport with custom GLSL Fresnel shaders, procedural Lightformer studio HDRI, and a MongoDB-backed preset & shareable revision API.",
    highlights: [
      "Locked 60fps PBR rendering on mobile and desktop with instanced geometry",
      "Shareable scene permalinks persisted in MongoDB with instant state hydration",
      "Custom physical camera inertia and lighting rig transitions",
    ],
    techStack: ["React Three Fiber", "Three.js", "GLSL", "Next.js", "TypeScript", "MongoDB"],
    coverImage: "",
    galleryImages: [],
    liveUrl: "https://kinetix-atelier.demo",
    repoUrl: "https://github.com/skjasir/kinetix-atelier",
    accentColor: "#D8C7A8",
    featured: true,
    published: true,
    order: 2,
    views: 38,
    pulses: 18,
    demoClicks: 15,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "proj_pulsegrid",
    title: "PulseGrid Telemetry",
    slug: "pulsegrid-telemetry",
    subtitle: "Distributed API Observability & Edge Trace Explorer",
    category: "Systems & APIs",
    year: "2025",
    role: "Systems & Backend Engineer",
    client: "Developer Tooling Platform",
    summary:
      "High-throughput request tracing platform capturing p95/p99 latency waterfalls, MongoDB query plans, and edge cold-start diagnostics across distributed microservices.",
    challenge:
      "Engineering teams lacked visibility into tail-latency regressions without paying enterprise SaaS markup for raw log ingestion.",
    architecture:
      "Implemented compressed ingestion workers, MongoDB time-series aggregation pipelines, and a keyboard-first React trace waterfall viewer.",
    highlights: [
      "Ingests 40,000+ spans/minute with automated rollup indexing in MongoDB",
      "Sub-second p99 waterfall filtering across millions of trace spans",
      "Role-based team workspaces with signed API token rotation",
    ],
    techStack: ["TypeScript", "Node.js", "MongoDB", "Next.js", "WebSockets", "Docker"],
    coverImage: "",
    galleryImages: [],
    liveUrl: "https://pulsegrid.demo",
    repoUrl: "https://github.com/skjasir/pulsegrid",
    accentColor: "#7FA69B",
    featured: false,
    published: true,
    order: 3,
    views: 29,
    pulses: 9,
    demoClicks: 11,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "proj_veloce_core",
    title: "Veloce Commerce",
    slug: "veloce-commerce",
    subtitle: "Headless Editorial Storefront & Studio Inventory CMS",
    category: "SaaS & Product",
    year: "2025",
    role: "Full-Stack Product Developer",
    client: "Direct-to-Consumer Brand",
    summary:
      "Bespoke headless commerce architecture uniting editorial lookbooks, optimistic cart transitions, inventory locking, and an internal operations studio.",
    challenge:
      "Off-the-shelf templates throttled creative direction and caused overselling during limited product drops.",
    architecture:
      "Next.js hybrid static/dynamic rendering, atomic MongoDB inventory reservations, Stripe webhook fulfillment, and an integrated admin console.",
    highlights: [
      "Zero oversells across 12,000-concurrent-visitor limited capsule drops",
      "98+ Lighthouse performance score with edge-cached editorial pages",
      "Custom admin workflow for drops, media assets, and customer inquiries",
    ],
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "MongoDB", "Stripe"],
    coverImage: "",
    galleryImages: [],
    liveUrl: "https://veloce-commerce.demo",
    repoUrl: "https://github.com/skjasir/veloce-commerce",
    accentColor: "#C98A5B",
    featured: false,
    published: true,
    order: 4,
    views: 31,
    pulses: 12,
    demoClicks: 14,
    createdAt: now,
    updatedAt: now,
  },
];

export const SEED_MESSAGES: MessageRecord[] = [
  {
    id: "msg_seed_hire_1",
    referenceCode: "SJ-2026-481A",
    inquiryType: "hire",
    name: "Elena Rostova",
    email: "elena@monolithlabs.io",
    company: "Monolith Labs",
    subject: "Full-Stack Architecture & Interactive Product Launch",
    projectType: "Full-Stack Web App",
    budget: "$12k – $25k",
    timeline: "1 – 2 months",
    message:
      "Hi Jasir — we loved the tactile engineering across your portfolio. We are building a Next.js + MongoDB analytics workspace with a 3D product showcase for our Series A launch and would love to discuss bringing you on as lead full-stack developer.",
    status: "new",
    read: false,
    starred: true,
    adminNotes: "",
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: "msg_seed_direct_2",
    referenceCode: "SJ-2026-903C",
    inquiryType: "message",
    name: "Marcus Vance",
    email: "marcus@vance.studio",
    company: "Vance Digital",
    subject: "Technical collaboration on WebGL + Next.js pipeline",
    projectType: "",
    budget: "",
    timeline: "",
    message:
      "Hey Sk Jasir, really sharp work on the Obsidian shader lighting and clean full-stack architecture. Would love to connect for future creative engineering collaborations.",
    status: "in_review",
    read: true,
    starred: false,
    adminNotes: "Follow up next week with availability.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
];
