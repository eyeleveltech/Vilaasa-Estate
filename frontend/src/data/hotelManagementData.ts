export interface CommitmentPillar {
  icon: string;
  title: string;
  description: string;
}

export interface ManagementArea {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface DepartmentTile {
  title: string;
  image: string;
}

export interface FinancialCard {
  icon: string;
  title: string;
  highlight?: string;
  description: string;
}

export interface CapabilityItem {
  icon: string;
  title: string;
  description: string;
}

export interface TrackRecordHotel {
  name: string;
  city: string;
  country: "UAE" | "Qatar" | "Oman" | "India";
  image?: string;
  icon?: string;
  bullets: string[];
}

export interface HotelBrandPartner {
  name: string;
  displayMain: string;
  displaySub: string;
  accent: string;
  sansStyle?: boolean;
  logoSvg?: string;
}

export interface FeeTier {
  eyebrow: string;
  metric: string;
  metricSmall?: boolean;
  description: string;
}

// ============================================================================
// CENTRALISED MEDIA PATHS — swap any path once client supplies final photography
// ============================================================================
export const HOTEL_MGMT_IMAGES = {
  heroLobby: "/hotel-management/hero-hotel-lobby.jpg",
  financialTower: "/hotel-management/hotel-financial-tower.jpg",
  duskPool: "/hotel-management/hotel-dusk-pool.jpg",
  wilsonRayanPortrait: "/team/wilson-rayan.jpg",
};

// H2 — Our Commitment. Your Success. (Slide 6, UK English)
export const commitmentPillars: CommitmentPillar[] = [
  {
    icon: "speed",
    title: "Maximise Efficiency",
    description:
      "Streamlined operations and resource optimisation across every shift and department.",
  },
  {
    icon: "hotel_class",
    title: "Exceptional Guest Satisfaction",
    description:
      "Delivering memorable experiences that build lasting guest loyalty and repeat stays.",
  },
  {
    icon: "trending_up",
    title: "Drive Profitability",
    description:
      "Data-driven strategies that enhance revenue and control operating costs.",
  },
  {
    icon: "handshake",
    title: "Owner Partnership",
    description:
      "Transparent communication, accountability, and protecting your hospitality asset.",
  },
];

// H3 — What We Manage (Client revised 10-card list, non-repetitive with H2)
export const whatWeManageCards: ManagementArea[] = [
  {
    id: "01",
    icon: "monitoring",
    title: "Optimise Revenue",
    description:
      "Multi-channel rate positioning across rooms, dining, banquets, and ancillary outlets.",
  },
  {
    id: "02",
    icon: "account_balance_wallet",
    title: "Drive Profitability",
    description:
      "Margin protection through departmental GOP controls, payroll ratios, and vendor audits.",
  },
  {
    id: "03",
    icon: "verified_user",
    title: "Owner Partnership",
    description:
      "Monthly owner packs, capital approval governance, and direct leadership reporting.",
  },
  {
    id: "04",
    icon: "analytics",
    title: "Revenue Management",
    description:
      "Dynamic ADR, occupancy forecasting, OTA channel mix, and seasonal yield strategy.",
  },
  {
    id: "05",
    icon: "architecture",
    title: "Project Management",
    description:
      "End-to-end pre-opening readiness, critical-path scheduling, and refurbishment oversight.",
  },
  {
    id: "06",
    icon: "concierge",
    title: "Guest Engagement",
    description:
      "Personalised VIP arrival protocols, service recovery standards, and loyalty touchpoints.",
  },
  {
    id: "07",
    icon: "groups",
    title: "Employee Engagement",
    description:
      "Structured hospitality training, career pathways, and high-retention team culture.",
  },
  {
    id: "08",
    icon: "eco",
    title: "CSR",
    description:
      "Responsible energy stewardship, local sourcing initiatives, and measurable community impact.",
  },
  {
    id: "09",
    icon: "workspace_premium",
    title: "Operational Excellence",
    description:
      "Brand-grade SOPs, daily quality audits, and consistent service across every shift.",
  },
  {
    id: "10",
    icon: "tune",
    title: "Maximising Efficiency",
    description:
      "Smart shift rostering, preventive maintenance schedules, and lean procurement workflows.",
  },
];

// H4 — Departments We Run (Client revised 10 non-clickable image tiles — TITLES ONLY)
export const departmentTiles: DepartmentTile[] = [
  { title: "Rooms Division", image: "/hotel-management/dept-rooms-division.jpg" },
  { title: "Food & Beverage Service", image: "/hotel-management/dept-fb-service.jpg" },
  { title: "Food & Beverage Production", image: "/hotel-management/dept-fb-production.jpg" },
  { title: "Spa & Recreation", image: "/hotel-management/dept-spa-recreation.jpg" },
  { title: "Revenue Management", image: "/hotel-management/dept-revenue-management.jpg" },
  { title: "Safety & Security", image: "/hotel-management/dept-safety-security.jpg" },
  { title: "Sales & Marketing", image: "/hotel-management/dept-sales-marketing.jpg" },
  { title: "Materials Management", image: "/hotel-management/dept-materials-management.jpg" },
  { title: "Finance", image: "/hotel-management/dept-finance.jpg" },
  { title: "Human Resources", image: "/hotel-management/dept-human-resources.jpg" },
];

// H5 — Financial Controls & Budgets (Slide 7)
export const financialControlCards: FinancialCard[] = [
  {
    icon: "account_balance",
    title: "Working Capital & Operating Accounts",
    description:
      "The owner funds all working capital, while the operator manages dedicated bank accounts in trust for the owner with complete auditability.",
  },
  {
    icon: "assignment",
    title: "Annual Business Plans & Budgets",
    description:
      "The operator drafts comprehensive operating and capital budgets each year, requiring explicit owner approval for major spending thresholds.",
  },
  {
    icon: "chair",
    title: "FF&E Reserve Fund",
    highlight: "3% to 5% of gross revenue",
    description:
      "A set percentage (3% to 5% of gross revenue) is set aside into a dedicated furniture, fixtures & equipment (FF&E) reserve account for periodic property renovations and refurbishments funded by the owner.",
  },
];

export const financialBenefits = [
  {
    icon: "verified_user",
    title: "Strong Controls",
    description: "Safeguarding owner investments with disciplined governance.",
  },
  {
    icon: "insights",
    title: "Better Decisions",
    description: "Data-driven planning for sustainable financial growth.",
  },
  {
    icon: "shield",
    title: "Risk Mitigation",
    description: "Prudent budgeting and reserves ensure long-term resilience.",
  },
  {
    icon: "handshake",
    title: "Owner Alignment",
    description: "Every financial decision supports owner goals.",
  },
];

// H6 — Capabilities (Slide 3 footer)
export const capabilitiesList: CapabilityItem[] = [
  {
    icon: "trending_up",
    title: "Hotel Performance Optimisation",
    description: "Data-driven strategies to maximise hotel value.",
  },
  {
    icon: "fact_check",
    title: "Hotel Management Accountability",
    description: "Ensuring compliance, standards, and performance delivery.",
  },
  {
    icon: "bar_chart",
    title: "Revenue Enhancement",
    description: "Driving top-line growth and market positioning.",
  },
  {
    icon: "savings",
    title: "Cost & Expense Management",
    description: "Optimising costs while maintaining quality.",
  },
  {
    icon: "security",
    title: "Value Creation & Risk Management",
    description: "Protecting assets and enhancing long-term value.",
  },
  {
    icon: "diversity_3",
    title: "Strategic Advisory & Commercial Engagement",
    description: "Hands-on commercial approach for sustainable results.",
  },
];

// H7 — Leadership & Track Record (Wilson Rayan · Slide 3 + Brief p.10 & p.12 fixes)
export const wilsonStats = [
  { value: "35+ Years", label: "Global hospitality leadership" },
  { value: "Pre-Opening Expertise", label: "Driving successful property launches" },
  { value: "Hotel Performance", label: "Enhancing value and maximising returns" },
  { value: "Middle East & India", label: "Experience across MENA, India & beyond" },
];

export const areasOfExpertiseChips = [
  "Project Management",
  "Operations Management",
  "Spa & Recreation Management",
  "Finance: Budgeting & P&L Analysis",
  "Guest Engagement",
  "Employee Engagement",
  "CSR Leadership",
];

export const trackRecordHotels: TrackRecordHotel[] = [
  {
    name: "H Dubai",
    city: "Dubai, UAE",
    country: "UAE",
    bullets: [
      "Twin towers: 40-floor office tower & 34-floor luxury 5-star hotel with 236 rooms, 10 restaurants, spa, pool, recreation centre, meeting rooms, and ballroom.",
      'The world-renowned Mandara Spa won "World\'s Best Urban Escape Spa" during his tenure.',
    ],
  },
  {
    name: "Bab Al Qasr",
    city: "Abu Dhabi, UAE",
    country: "UAE",
    bullets: [
      "Palatial 677 guestrooms (412) and apartments (265) with panoramic views over the Presidential Palace, Corniche, and Arabian Gulf.",
      "17 meeting rooms, grand ballroom, 4 levels of basement parking, 8 restaurants, and curated retail.",
    ],
  },
  {
    name: "Oryx Rotana (now Hyatt Oryx) and Qatar Airways, Doha: two pre-opening properties",
    city: "Doha, Qatar",
    country: "Qatar",
    bullets: [
      "Held senior Director role in the pre-opening and operations of Oryx Rotana and the First-Class Lounge at New Doha International Airport.",
      "Delivered full operational launch readiness and commercial performance across both flagship properties.",
    ],
  },
  {
    name: "Crowne Plaza Muscat",
    city: "Qurum, Sultanate of Oman",
    country: "Oman",
    bullets: [
      "Managed hotel operations, driving strong financial performance and guest satisfaction.",
      "Oversaw pre-opening, positioning, and establishing the hotel as a preferred city business destination.",
    ],
  },
  {
    name: "Grand Millennium Muscat",
    city: "Muscat, Sultanate of Oman",
    country: "Oman",
    bullets: [
      "Led operations and performance strategy to maximise revenue and profitability.",
      "Implemented best-in-class service standards and operational efficiencies.",
    ],
  },
  {
    name: "Le Royal Méridien",
    city: "Chennai, India",
    country: "India",
    bullets: [
      "Managed overall hotel operations with a focus on revenue growth and cost efficiencies.",
      "Strengthened market positioning and enhanced guest experience.",
    ],
  },
  {
    name: "Sterling Resorts, Kodaikanal Lake View",
    city: "Kodaikanal, India",
    country: "India",
    bullets: [
      "Oversaw resort operations in scenic hillside surroundings.",
      "Drove occupancy, profitability, and guest satisfaction through effective asset management.",
    ],
  },
  {
    name: "Sterling Resorts, Ooty Elk Hill",
    city: "Ooty, India",
    country: "India",
    bullets: [
      "Enhanced operational efficiency and elevated service standards.",
      "Maximised asset performance in a key leisure destination.",
    ],
  },
  {
    name: "Qatar Airways First Class Lounge",
    city: "New Doha International Airport, Qatar",
    country: "Qatar",
    icon: "flight_class",
    bullets: [
      "Held senior Director role in the pre-opening and operations of the flagship First-Class Lounge.",
      "Delivering world-class service and passenger experience excellence.",
    ],
  },
];

// H8 — Exact 20 Hotel Brand Partnerships in Exact Brief Order & Spelling (Brief p.11)
export const hotelBrandPartners: HotelBrandPartner[] = [
  { name: "Marriott International", displayMain: "MARRIOTT", displaySub: "International", accent: "#e05252" },
  { name: "Hilton", displayMain: "HILTON", displaySub: "Hospitality", accent: "#4aa3df", sansStyle: true },
  { name: "Choice Hotels International", displayMain: "CHOICE HOTELS", displaySub: "International", accent: "#f08a4b", sansStyle: true },
  { name: "Wyndham Hotels & Resorts", displayMain: "WYNDHAM", displaySub: "Hotels & Resorts", accent: "#52a9ff", sansStyle: true },
  { name: "Best Western Hotels & Resorts", displayMain: "BEST WESTERN", displaySub: "Hotels & Resorts", accent: "#5ba4e5" },
  { name: "InterContinental Hotels Group (IHG)", displayMain: "IHG", displaySub: "InterContinental Hotels Group", accent: "#e87a42", sansStyle: true },
  { name: "Radisson Hotel Group", displayMain: "RADISSON", displaySub: "Hotel Group", accent: "#4ecdc4" },
  { name: "Shangri-La Hotels & Resorts", displayMain: "SHANGRI-LA", displaySub: "Hotels & Resorts", accent: "#dfac2a" },
  { name: "Hyatt Hotels Corporation", displayMain: "HYATT", displaySub: "Hotels Corporation", accent: "#7aa7e0", sansStyle: true },
  { name: "Meliá Hotels International", displayMain: "MELIÁ", displaySub: "Hotels International", accent: "#d4a359" },
  { name: "Four Seasons Hotels & Resorts", displayMain: "FOUR SEASONS", displaySub: "Hotels & Resorts", accent: "#e6d5b8" },
  { name: "Dusit International", displayMain: "DUSIT", displaySub: "International", accent: "#d9a441" },
  { name: "Rotana Hotels", displayMain: "ROTANA", displaySub: "Hotels", accent: "#e06d53" },
  { name: "Accor", displayMain: "ACCOR", displaySub: "Hospitality Group", accent: "#c9a24b", sansStyle: true },
  { name: "The Ascott Limited", displayMain: "THE ASCOTT", displaySub: "Limited", accent: "#52b788" },
  { name: "Minor Hotels", displayMain: "MINOR HOTELS", displaySub: "Global Portfolio", accent: "#d49b54", sansStyle: true },
  { name: "Millennium Hotels & Resorts", displayMain: "MILLENNIUM", displaySub: "Hotels & Resorts", accent: "#7f9cf5" },
  { name: "MGM Resorts International", displayMain: "MGM RESORTS", displaySub: "International", accent: "#dfac2a", sansStyle: true },
  { name: "Banyan Group", displayMain: "BANYAN GROUP", displaySub: "Resorts & Sanctuaries", accent: "#e08e45" },
  { name: "Mandarin Oriental", displayMain: "MANDARIN ORIENTAL", displaySub: "Hotel Group", accent: "#e5b84b" },
];

// H9 — Fee Structure (Slide 10 — Public Figures Confirmed)
export const feeStructureCards: FeeTier[] = [
  {
    eyebrow: "Base Management Fee",
    metric: "5%",
    description:
      "Of the hotel's gross revenues, paid to the operator regardless of profitability to cover central overhead and brand management.",
  },
  {
    eyebrow: "Incentive Management Fee",
    metric: "10%",
    description:
      "Of adjusted gross operating profit (GOP), directly rewarding the operator for strong bottom-line financial performance.",
  },
  {
    eyebrow: "Chain / System Services Fees",
    metric: "System Pass-Through",
    metricSmall: true,
    description:
      "Additional charges for centralised reservation systems (CRS), global marketing, loyalty programmes, and IT infrastructure.",
  },
  {
    eyebrow: "One-Time Assessment Fee",
    metric: "₹2,00,000",
    description:
      "Initial on-site property assessment plus travel-related expense reimbursement for 3 people.",
  },
];

export const feeBenefits = [
  { icon: "trending_up", label: "Higher Revenue Growth" },
  { icon: "precision_manufacturing", label: "Operational Efficiency" },
  { icon: "hotel_class", label: "Guest Experience" },
  { icon: "verified", label: "Brand Positioning" },
  { icon: "diamond", label: "Long-Term Value" },
];
