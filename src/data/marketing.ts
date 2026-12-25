export const CONTACT_EMAIL = "zahraghorbanian204@gmail.com";
export const LINKEDIN_URL = "https://linkedin.com/in/zarghn";

export function buildMailto(subject?: string): string {
  return subject
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
    : `mailto:${CONTACT_EMAIL}`;
}

export interface CareerRole {
  id: string;
  company: string;
  focus: string;
  dates: string;
  year: string;
  role: string;
  context: string;
  leadership: boolean;
  points: string[];
}

export interface MarketingPillar {
  id: string;
  title: string;
  step: string;
  desc: string;
  accent: string;
  skills: string[];
  roles: string[];
  artKey: "foundation" | "acquisition" | "retention" | "analytics";
}

export interface LeadershipScope {
  tag: string;
  title: string;
  desc: string;
  focus: string;
}

export type DeliverableCategory = "strategy" | "execution" | "analytics";

export interface ExecutiveDeliverable {
  code: string;
  category: DeliverableCategory;
  label: string;
  title: string;
  desc: string;
}

export interface HeroBin {
  title: string;
  subtitle: string;
}

export interface ProofItem {
  id: "views" | "followers" | "paris" | "studio" | "system";
  text: string;
}

export const STAGE_CAPTIONS: ReadonlyArray<[number, string]> = [
  [0, "Some numbers feel wrong. Find them."],
  [3, "The hum in the room gets a little quieter."],
  [5, "Halfway. The desk lamp seems warmer now."],
  [8, "Almost done. Nobody told you what for."],
  [10, "Thank you. The numbers will be back tomorrow."],
];

export const HERO_BINS: HeroBin[] = [
  { title: "Strategy & Brand", subtitle: "Positioning, GTM, journeys" },
  { title: "Campaigns & Media", subtitle: "360° launches, budgets, ROI" },
  { title: "Social & Content", subtitle: "6-month plans, calendars, growth" },
  { title: "Analytics & Ops", subtitle: "KPI dashboards, teams, Agile" },
];

export const RIBBON_BACK = [
  "Go-To-Market",
  "Media Planning",
  "Customer Journey",
  "Competitor Analysis",
  "Funnel Growth",
];

export const RIBBON_FRONT = [
  "Marketing Strategy",
  "Brand Positioning",
  "Campaign Architecture",
  "KPI Dashboards",
  "Team Leadership",
];

export const PROOF_ITEMS: ProofItem[] = [
  {
    id: "views",
    text: "Campaigns and short-form growth engines watched millions of times.",
  },
  {
    id: "followers",
    text: "Managed social presence and engagement for 500,000+ followers.",
  },
  {
    id: "paris",
    text: "A French brand trusts me with its complete digital marketing presence.",
  },
  {
    id: "studio",
    text: "Co-founded a creative & marketing studio and led client strategy.",
  },
  {
    id: "system",
    text: "Strategy, brand positioning, campaigns, analytics, and team leadership. One system.",
  },
];

export const MARKETING_PILLARS: MarketingPillar[] = [
  {
    id: "strategy",
    title: "Marketing Strategy & Brand Positioning",
    step: "01 · Foundation",
    desc: "Turning business goals into clear market positioning, customer journey maps, competitive differentiation, and full-funnel growth plans.",
    accent: "#a9d0bc",
    artKey: "foundation",
    skills: [
      "Marketing Strategy",
      "Brand Strategy & Positioning",
      "Go-To-Market (GTM)",
      "Competitor Analysis",
      "Customer Journey Mapping",
      "Value Proposition",
      "Audience Segmentation",
      "Brand Equity",
    ],
    roles: ["renovez", "bamzi", "vip"],
  },
  {
    id: "campaigns",
    title: "Campaign Architecture & Media Planning",
    step: "02 · Acquisition",
    desc: "Building integrated campaigns from zero to post-mortem—structuring media plans, allocating budgets, and optimizing every stage of the funnel.",
    accent: "#c4d0da",
    artKey: "acquisition",
    skills: [
      "360° Campaign Management",
      "Media Planning",
      "Budget Allocation",
      "Customer Acquisition",
      "Full-Funnel Strategy",
      "Paid & Organic Mix",
      "Conversion Optimization (CRO)",
      "Post-Campaign Debriefs",
    ],
    roles: ["karvan", "renovez", "vip"],
  },
  {
    id: "social",
    title: "Social Media & Content Growth Systems",
    step: "03 · Reach & Retention",
    desc: "Designing 6-month social roadmaps, editorial calendars, and high-retention storytelling engines that turn attention into loyal demand.",
    accent: "#8fc7d4",
    artKey: "retention",
    skills: [
      "6-Month Social Strategy",
      "Content Strategy",
      "Editorial Calendars",
      "Short-Form Viral Growth",
      "Audience Engagement",
      "Creative Direction",
      "Production Budgeting",
      "Community Retention",
    ],
    roles: ["vip", "khabar", "renovez"],
  },
  {
    id: "analytics",
    title: "Performance Analytics & Team Leadership",
    step: "04 · Scale & Ops",
    desc: "Measuring what moves revenue through clear KPI dashboards, organizing marketing teams, running Agile workflows, and aligning stakeholders.",
    accent: "#d3dcae",
    artKey: "analytics",
    skills: [
      "Marketing Dashboards",
      "KPI & ROI Reporting",
      "Funnel Diagnostics",
      "Team Org & Playbooks",
      "Agile & Scrum Marketing",
      "Stakeholder Alignment",
      "Agency & Freelancer Ops",
      "Experimentation & A/B Logic",
    ],
    roles: ["aseman", "bamzi", "renovez"],
  },
];

export const LEADERSHIP_SCOPES: LeadershipScope[] = [
  {
    tag: "Scope 01 · Growth & Acquisition",
    title: "Digital Marketing Manager",
    desc: "Owning the digital growth engine—from full-funnel acquisition strategy and paid/organic campaigns to conversion optimization and reporting.",
    focus: "Core Focus: Digital Strategy · Customer Acquisition · Campaigns · Measurable Growth",
  },
  {
    tag: "Scope 02 · Identity & Equity",
    title: "Brand Manager",
    desc: "Shaping how the market perceives, remembers, and chooses the brand—building consistent positioning, messaging, and long-term brand value.",
    focus: "Core Focus: Brand Identity · Positioning · Brand Value · Long-Term Growth",
  },
  {
    tag: "Scope 03 · Department & Business Impact",
    title: "Head of Marketing",
    desc: "Leading the entire marketing function—aligning annual budgets, team structure, cross-channel strategy, and executive business outcomes.",
    focus: "Core Focus: Department Leadership · Budgets · Teams · Strategy · Revenue Impact",
  },
];

export const DELIVERABLES: ExecutiveDeliverable[] = [
  {
    code: "DOC-01",
    category: "strategy",
    label: "Strategy",
    title: "Complete Business Marketing Strategy",
    desc: "End-to-end roadmap aligning commercial targets, ideal customer profiles, channel architecture, and quarterly growth milestones.",
  },
  {
    code: "DOC-02",
    category: "strategy",
    label: "Brand",
    title: "Brand Strategy & Positioning Document",
    desc: "Clear brand DNA, competitive differentiation, messaging hierarchy, tone of voice, and long-term brand equity guidelines.",
  },
  {
    code: "DOC-03",
    category: "strategy",
    label: "Social",
    title: "6-Month Social Media Strategy",
    desc: "Two-quarter platform playbook covering growth pillars, format mix, engagement loops, community rules, and KPI benchmarks.",
  },
  {
    code: "DOC-04",
    category: "execution",
    label: "Campaigns",
    title: "End-to-End Advertising Campaign",
    desc: "Full campaign lifecycle from audience insight, hook, and creative direction to launch optimization and post-campaign ROI analysis.",
  },
  {
    code: "DOC-05",
    category: "execution",
    label: "Media & Budget",
    title: "Media Plan & Budget Allocation",
    desc: "Channel mix, flighting schedule, spend splits across awareness and conversion, CPA/ROAS targets, and pacing controls.",
  },
  {
    code: "DOC-06",
    category: "execution",
    label: "Content",
    title: "Content Strategy & Editorial Calendar",
    desc: "Structured multi-channel publishing engine mapping funnel stages, production pipelines, campaign moments, and repurposing workflows.",
  },
  {
    code: "DOC-07",
    category: "analytics",
    label: "Analytics",
    title: "Marketing Performance Dashboard",
    desc: "Executive KPI framework tracking acquisition cost, conversion velocity, retention signals, channel ROI, and weekly optimizations.",
  },
  {
    code: "DOC-08",
    category: "analytics",
    label: "Intelligence",
    title: "Competitor & Market Analysis",
    desc: "Structured teardown of rival positioning, ad angles, content velocity, offer structures, and high-leverage market whitespace.",
  },
  {
    code: "DOC-09",
    category: "strategy",
    label: "Funnel",
    title: "Customer Journey Map",
    desc: "Touchpoint-by-touchpoint blueprint diagnosing friction from first discovery and consideration to purchase, retention, and advocacy.",
  },
  {
    code: "DOC-10",
    category: "analytics",
    label: "Leadership",
    title: "Marketing Org Structure & Team Plan",
    desc: "Scalable team hierarchy, role scorecards, Agile sprint cadences, agency/freelancer coordination, and clear KPI ownership.",
  },
];

export const CAREER_ROLES: CareerRole[] = [
  {
    id: "renovez",
    company: "Renovez Paris",
    focus: "Full-Funnel Growth",
    dates: "08/2025 – Present",
    year: "2025",
    role: "Digital Marketing Manager",
    context: "France, remote",
    leadership: true,
    points: [
      "Own the brand’s full digital marketing strategy, market positioning, Instagram growth, and publishing roadmap.",
      "Run end-to-end campaign workflows and manage production budgets for commercial photo and film shoots.",
      "Translate performance data and audience signals into sharper creative testing and acquisition decisions.",
    ],
  },
  {
    id: "karvan",
    company: "Karvansafar",
    focus: "Campaign Architecture",
    dates: "01/2025 – 04/2026",
    year: "2025",
    role: "Brand & Digital Campaign Strategist / Senior Designer",
    context: "Freelance",
    leadership: false,
    points: [
      "Directed visual identity and multi-channel execution for high-season travel acquisition campaigns.",
      "Converted commercial marketing briefs into cohesive social, promo, and digital ad suites delivered on target.",
    ],
  },
  {
    id: "bamzi",
    company: "Bamzi Creative",
    focus: "Studio Leadership",
    dates: "03/2025 – 07/2025",
    year: "2025",
    role: "Co-founder, Marketing Strategy & Production Lead",
    context: "Four-person studio",
    leadership: true,
    points: [
      "Co-founded and structured a four-person branding and marketing studio, owning client strategy and delivery ops.",
      "Led client onboarding, campaign planning, creative direction, and cross-functional team coordination.",
    ],
  },
  {
    id: "khabar",
    company: "Khabarfori",
    focus: "Content Systems",
    dates: "09/2024 – 01/2025",
    year: "2024",
    role: "Content Strategist & Visual Storytelling Lead",
    context: "Digital media",
    leadership: false,
    points: [
      "Built editorial planning systems and high-velocity social media strategies for daily digital publishing.",
      "Directed scenario-driven video and motion formats engineered for watch-time retention and organic shares.",
    ],
  },
  {
    id: "vip",
    company: "VIP Parvaz",
    focus: "500K+ Audience",
    dates: "08/2023 – 08/2024",
    year: "2023",
    role: "Social Media & Growth Content Specialist",
    context: "Travel",
    leadership: false,
    points: [
      "Helped grow and manage social presence and audience engagement across 500,000+ followers.",
      "Engineered repeatable short-form campaign concepts that reached millions of organic views and leads.",
    ],
  },
  {
    id: "aseman",
    company: "Aseman Software Group",
    focus: "Agile & Product Ops",
    dates: "10/2021 – 08/2023",
    year: "2021",
    role: "Scrum Master & Digital Product Liaison",
    context: "Software",
    leadership: true,
    points: [
      "Facilitated Agile/Scrum delivery workflows and acted as the primary strategic bridge between clients and engineering.",
      "Presented software solutions to stakeholders and supported web execution—building deep fluency in product, UX, and CRO.",
    ],
  },
];

export const LEADERSHIP_TAGS = [
  "Marketing Dept. Planning",
  "Production & Media Budgeting",
  "Agile & Scrum Workflows",
  "Stakeholder Reporting",
  "Creative & Video Direction",
  "UI/UX & Web CRO Fluency",
  "Remote Cross-Border Leadership",
  "Mizito & Ops Systems",
];

export function companyById(id: string): string {
  return CAREER_ROLES.find((r) => r.id === id)?.company ?? "";
}
