export interface CoreExpertiseItem {
  icon: string;
  title: string;
  description: string;
}

export interface AllianceCard {
  title: string;
  description: string;
  image: string;
  imageFit?: "cover" | "contain";
}

export interface IconStripItem {
  icon: string;
  title: string;
  description: string;
}

export interface CareerHighlight {
  icon: string;
  title: string;
  description: string;
}

export interface LeadershipMember {
  name: string;
  role: string;
  portrait: string;
  stats: { value: string; label: string }[];
  ctaLabel?: string;
  ctaHref?: string;
}

// ============================================================================
// CENTRALISED MEDIA PATHS — easy swap once client provides final photography
// ============================================================================
export const ABOUT_IMAGES = {
  heroSkyline: "/about/hero-about-skyline.jpg",
  parentBoardroom: "/about/about-parent-boardroom.jpg",
  founderPortrait: "/team/muhammad-jameel.jpg",
  groupGmPortrait: "/team/wilson-rayan.jpg",
};

// A3 — Core Expertise (Slide 1, Real Estates -> Real Estate)
export const coreExpertiseList: CoreExpertiseItem[] = [
  {
    icon: "fact_check",
    title: "Auditing",
    description: "Ensuring accuracy, transparency, and regulatory compliance.",
  },
  {
    icon: "gavel",
    title: "Legal Consulting",
    description: "Practical legal solutions that protect, defend, and empower.",
  },
  {
    icon: "family_restroom",
    title: "Family Office Management",
    description: "Holistic stewardship of wealth, legacy, and family governance.",
  },
  {
    icon: "account_balance",
    title: "Wealth Management",
    description: "Customised strategies for wealth creation, preservation, and growth.",
  },
  {
    icon: "home_work",
    title: "Property Management",
    description: "End-to-end management maximising value and efficiency.",
  },
  {
    icon: "domain",
    title: "Real Estate",
    description: "Strategic advisory for buying, selling, and real estate investments.",
  },
];

// A4 — Global Presence & Alliances (Slide 1, deduplicated, Pickleball fixed)
export const globalAllianceCards: AllianceCard[] = [
  {
    title: "Global Presence",
    description:
      "Property management and real estate stewardship across India, Brunei, and the United Arab Emirates.",
    image: "/about/alliance-global-hubs.jpg",
  },
  {
    title: "Strategic Alliance with Carlton, UK",
    description:
      "Dedicated hospitality partnership developing and operating destination wellness resorts and spas.",
    image: "/about/alliance-carlton-wellness.jpg",
  },
  {
    title: "S for Sports",
    description:
      "Sports management company managing clubs including Bengaluru Jawans in the World Pickleball League.",
    image: "/about/alliance-bjxwpl.jpg",
    imageFit: "contain",
  },
];

// A5 — Our Approach (Slide 1 — separate from A7 Values)
export const approachItems: IconStripItem[] = [
  {
    icon: "person_check",
    title: "Client-Centric",
    description: "Personalised solutions built around your unique goals.",
  },
  {
    icon: "verified_user",
    title: "Integrity First",
    description: "Uncompromising ethical standards and absolute confidentiality.",
  },
  {
    icon: "insights",
    title: "Strategic Insight",
    description: "Deep expertise with forward-thinking perspectives.",
  },
  {
    icon: "handshake",
    title: "Lasting Partnerships",
    description: "Long-term relationships built on trust, results, and reliability.",
  },
];

// A6 — Founder & CEO Career Highlights (Slide 2, trimmed to 2 lines each)
export const founderCareerHighlights: CareerHighlight[] = [
  {
    icon: "monitoring",
    title: "Investment Banking & Wealth Management Expertise",
    description:
      "Built extensive experience across investment banking, wealth management, and alternative investments.",
  },
  {
    icon: "corporate_fare",
    title: "Founder & Builder of NJ Macson",
    description:
      "Founded and developed NJ Macson into a comprehensive Family Office Services platform serving HNI/UHNI clients, business leaders, and public figures.",
  },
  {
    icon: "public",
    title: "Pioneer in Alternative Investment Solutions",
    description:
      "Created a diversified ecosystem spanning real estate, shipping, logistics, leasing, energy, mining, petroleum, precious metals, and private investments.",
  },
];

// A7 — What We Stand For (Slide 2 — 5 values directly under founder)
export const founderValues: IconStripItem[] = [
  {
    icon: "balance",
    title: "Integrity",
    description: "Upholding the highest standards of honesty and transparency.",
  },
  {
    icon: "diversity_1",
    title: "Relationship Driven",
    description:
      "Building lasting relationships based on trust, respect, and personalised service.",
  },
  {
    icon: "lightbulb",
    title: "Expertise",
    description: "Delivering informed solutions through deep knowledge and experience.",
  },
  {
    icon: "trending_up",
    title: "Performance Focused",
    description: "Committed to creating sustainable value and measurable results.",
  },
  {
    icon: "lock",
    title: "Confidentiality",
    description: "Safeguarding our clients' interests with utmost discretion and care.",
  },
];

// A8 — Leadership Team (Extensible array so additional leaders can be added cleanly)
export const leadershipTeam: LeadershipMember[] = [
  {
    name: "Wilson Rayan",
    role: "Group General Manager",
    portrait: ABOUT_IMAGES.groupGmPortrait,
    stats: [
      { value: "35+ Years", label: "Global hospitality leadership" },
      { value: "Pre-Opening Expertise", label: "Driving successful property launches" },
      { value: "Hotel Performance", label: "Enhancing value and maximising returns" },
      { value: "Middle East & India", label: "Experience across MENA, India & beyond" },
    ],
    ctaLabel: "See His Hotel Track Record",
    ctaHref: "/hotel-management#H7",
  },
];
