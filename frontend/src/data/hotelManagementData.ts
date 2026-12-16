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
  step: string;
  badge: string;
  icon: string;
  title: string;
  highlight?: string;
  description: string;
  takeaway: string;
}

export interface CapabilityItem {
  icon: string;
  title: string;
  description: string;
}

export type TrackRecordFit = "cover" | "contain-ambient";

export interface TrackRecordHotel {
  name: string;
  city: string;
  country: "UAE" | "Qatar" | "Oman" | "India";
  image?: string;
  imagePosition?: string;
  imageFit?: TrackRecordFit;
  hoverImage?: string;
  hoverImagePosition?: string;
  hoverImageFit?: TrackRecordFit;
  icon?: string;
  bullets: string[];
  responsibilities?: string[];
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
  icon: string;
  tag: string;
  eyebrow: string;
  metric: string;
  metricSublabel: string;
  featured?: boolean;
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
    step: "01",
    badge: "100% Owner Trust",
    icon: "account_balance",
    title: "Working Capital & Operating Accounts",
    description:
      "The owner funds all working capital, while the operator manages dedicated bank accounts in trust for the owner with complete auditability.",
    takeaway: "Ring-fenced trust accounting & monthly reconciliation",
  },
  {
    step: "02",
    badge: "Owner-Approved CapEx",
    icon: "assignment",
    title: "Annual Business Plans & Budgets",
    description:
      "The operator drafts comprehensive operating and capital budgets each year, requiring explicit owner approval for major spending thresholds.",
    takeaway: "Zero unapproved capital expenditure above threshold",
  },
  {
    step: "03",
    badge: "3% – 5% Gross Revenue",
    icon: "chair",
    title: "FF&E Reserve Fund",
    highlight: "3% to 5% of gross revenue",
    description:
      "A set percentage (3% to 5% of gross revenue) is set aside into a dedicated furniture, fixtures & equipment (FF&E) reserve account for periodic property renovations and refurbishments funded by the owner.",
    takeaway: "Preserves five-star asset condition & long-term value",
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
    image: "/hotel-management/track-record/h-dubai-pool.jpg",
    imagePosition: "50% 60%",
    imageFit: "cover",
    hoverImage: "/hotel-management/track-record/h-dubai-exterior.jpg",
    hoverImagePosition: "50% 35%",
    hoverImageFit: "contain-ambient",
    bullets: [
      "Twin towers: 40-floor office tower & 34-floor luxury 5-star hotel (236 rooms, 10 restaurants, ballroom) — led Operations, Guest Relations, Recreation, Safety & Security, and Employee Engagement.",
      'Managed the award-winning Mandara Spa ("World\'s Best Urban Escape Spa"), headed Revenue Room projects, and oversaw Budgeting & P&L Analysis.',
    ],
    responsibilities: [
      "Operations & Guest Relations",
      "Mandara Spa & Recreation",
      "Revenue Room Projects",
      "Safety & Security",
      "Employee Engagement",
      "Budgeting & P&L Analysis",
    ],
  },
  {
    name: "Bab Al Qasr",
    city: "Abu Dhabi, UAE",
    country: "UAE",
    image: "/hotel-management/track-record/bab-al-qasr.jpg",
    imagePosition: "50% 50%",
    imageFit: "contain-ambient",
    bullets: [
      "Palatial 677 guestrooms (412) and residences (265) overlooking the Arabian Gulf — led Guest Services across Front Office, Housekeeping, F&B, Sales, Spa, Recreation, and Beach Operations.",
      "Conducted service audits, implemented luxury brand SOPs and Front Office/Housekeeping standards, and created a new Virtual Reality (VR) Studio.",
    ],
    responsibilities: [
      "Guest Services & Standards",
      "Service Audits & SOPs",
      "Front Office & Housekeeping",
      "Spa, Recreation & Beach",
      "VR Studio Creation",
    ],
  },
  {
    name: "Oryx Rotana (now Hyatt Oryx) and Qatar Airways, Doha: two pre-opening properties",
    city: "Doha, Qatar",
    country: "Qatar",
    image: "/hotel-management/track-record/oryx-rotana.jpg",
    imagePosition: "50% 50%",
    bullets: [
      "Held a senior leadership role across pre-opening, operations, and capital projects for Oryx Rotana, delivering full launch readiness and commercial performance.",
      "Directed Guest Relations, Spa & Recreation, Safety & Security, and Quality Management to uphold five-star brand standards.",
    ],
    responsibilities: [
      "Pre-Opening",
      "Operations & Projects",
      "Guest Relations",
      "Spa & Recreation",
      "Safety & Security",
      "Quality Management",
    ],
  },
  {
    name: "Crowne Plaza Muscat",
    city: "Qurum, Sultanate of Oman",
    country: "Oman",
    image: "/hotel-management/track-record/crowne-plaza-muscat.jpg",
    imagePosition: "50% 30%",
    imageFit: "cover",
    bullets: [
      "Managed hotel operations, driving strong financial performance and guest satisfaction.",
      "Oversaw pre-opening, positioning, and establishing the hotel as a preferred city business destination.",
    ],
    responsibilities: [
      "Pre-Opening & Positioning",
      "Hotel Operations",
      "Financial Performance",
      "Guest Satisfaction",
    ],
  },
  {
    name: "Grand Millennium Muscat",
    city: "Muscat, Sultanate of Oman",
    country: "Oman",
    image: "/hotel-management/track-record/grand-millennium-muscat.jpg",
    imagePosition: "50% 50%",
    bullets: [
      "Led Quality Assurance audits, Brand Standards compliance, Marketing, and Guest Satisfaction initiatives alongside Employee Engagement and Welfare programmes.",
      "Directed Spa & Recreation Management, Budgeting, Forecasting, P&L Analysis, capital projects, and cost control to maximise profitability.",
    ],
    responsibilities: [
      "QA Audits & Brand Compliance",
      "Marketing & Guest Satisfaction",
      "Employee Engagement & Welfare",
      "Spa & Recreation",
      "Budgeting, Forecasting & P&L",
      "Projects & Cost Control",
    ],
  },
  {
    name: "Le Royal Méridien",
    city: "Chennai, India",
    country: "India",
    image: "/hotel-management/track-record/le-royal-meridien-chennai.jpg",
    imagePosition: "50% 52%",
    imageFit: "cover",
    bullets: [
      "Directed Club Management and overall hotel operations, driving revenue growth, cost efficiencies, and disciplined budgeting and financial performance.",
      "Led marketing and business strategy, event management, and hiring while elevating guest experience and customer satisfaction.",
    ],
    responsibilities: [
      "Club Management",
      "Guest & Customer Satisfaction",
      "Marketing & Business Strategy",
      "Event Management",
      "Budgeting & Financial Performance",
      "Hiring",
    ],
  },
  {
    name: "Sterling Resorts, Kodaikanal Lake View",
    city: "Kodaikanal, India",
    country: "India",
    image: "/hotel-management/track-record/sterling-kodaikanal.jpg",
    imagePosition: "50% 50%",
    bullets: [
      "Oversaw resort operations in scenic hillside surroundings.",
      "Drove occupancy, profitability, and guest satisfaction through effective asset management.",
    ],
    responsibilities: [
      "Resort Operations",
      "Occupancy & Profitability",
      "Guest Satisfaction",
      "Asset Management",
    ],
  },
  {
    name: "Sterling Resorts, Ooty Elk Hill",
    city: "Ooty, India",
    country: "India",
    image: "/hotel-management/track-record/sterling-ooty.jpg",
    imagePosition: "50% 42%",
    bullets: [
      "Enhanced operational efficiency and elevated service standards.",
      "Maximised asset performance in a key leisure destination.",
    ],
    responsibilities: [
      "Operational Efficiency",
      "Service Standards",
      "Leisure Asset Performance",
    ],
  },
  {
    name: "Qatar Airways First-Class Lounge Spa & Airport Hotel",
    city: "Hamad International Airport, Doha, Qatar",
    country: "Qatar",
    image: "/hotel-management/track-record/qatar-airport-exterior.jpg",
    imagePosition: "50% 55%",
    hoverImage: "/hotel-management/track-record/qatar-airport-interior.jpg",
    hoverImagePosition: "50% 50%",
    icon: "flight_class",
    bullets: [
      "Led the flagship Qatar Airways owning-company project encompassing the First-Class Lounge Spa and Airport Hotel within Hamad International Airport, Doha.",
      "Oversaw design coordination, equipment procurement, OS&E, snagging lists, pre-opening readiness, and end-to-end employee recruitment and training.",
    ],
    responsibilities: [
      "Design & Procurement",
      "OS&E & Snagging",
      "Pre-Opening",
      "Recruitment & Training",
      "First-Class Lounge Spa",
      "Airport Hotel",
    ],
  },
];

// H8 — Exact 20 Hotel Brand Partnerships in Exact Brief Order & Spelling (Brief p.11)
export const hotelBrandPartners: HotelBrandPartner[] = [
  { name: "Marriott International", displayMain: "MARRIOTT", displaySub: "International", accent: "#e05252", logoSvg: "/hotel-management/logos/marriott-international.svg" },
  { name: "Hilton", displayMain: "HILTON", displaySub: "Hospitality", accent: "#4aa3df", sansStyle: true, logoSvg: "/hotel-management/logos/hilton.svg" },
  { name: "Choice Hotels International", displayMain: "CHOICE HOTELS", displaySub: "International", accent: "#f08a4b", sansStyle: true, logoSvg: "/hotel-management/logos/choice-hotels.svg" },
  { name: "Wyndham Hotels & Resorts", displayMain: "WYNDHAM", displaySub: "Hotels & Resorts", accent: "#52a9ff", sansStyle: true, logoSvg: "/hotel-management/logos/wyndham.svg" },
  { name: "Best Western Hotels & Resorts", displayMain: "BEST WESTERN", displaySub: "Hotels & Resorts", accent: "#5ba4e5", logoSvg: "/hotel-management/logos/best-western.svg" },
  { name: "InterContinental Hotels Group (IHG)", displayMain: "IHG", displaySub: "InterContinental Hotels Group", accent: "#e87a42", sansStyle: true, logoSvg: "/hotel-management/logos/ihg.svg" },
  { name: "Radisson Hotel Group", displayMain: "RADISSON", displaySub: "Hotel Group", accent: "#4ecdc4", logoSvg: "/hotel-management/logos/radisson.svg" },
  { name: "Shangri-La Hotels & Resorts", displayMain: "SHANGRI-LA", displaySub: "Hotels & Resorts", accent: "#dfac2a", logoSvg: "/hotel-management/logos/shangri-la.svg" },
  { name: "Hyatt Hotels Corporation", displayMain: "HYATT", displaySub: "Hotels Corporation", accent: "#7aa7e0", sansStyle: true, logoSvg: "/hotel-management/logos/hyatt.svg" },
  { name: "Meliá Hotels International", displayMain: "MELIÁ", displaySub: "Hotels International", accent: "#d4a359", logoSvg: "/hotel-management/logos/melia.svg" },
  { name: "Four Seasons Hotels & Resorts", displayMain: "FOUR SEASONS", displaySub: "Hotels & Resorts", accent: "#e6d5b8", logoSvg: "/hotel-management/logos/four-seasons.svg" },
  { name: "Dusit International", displayMain: "DUSIT", displaySub: "International", accent: "#d9a441", logoSvg: "/hotel-management/logos/dusit.svg" },
  { name: "Rotana Hotels", displayMain: "ROTANA", displaySub: "Hotels", accent: "#e06d53", logoSvg: "/hotel-management/logos/rotana.png" },
  { name: "Accor", displayMain: "ACCOR", displaySub: "Hospitality Group", accent: "#c9a24b", sansStyle: true, logoSvg: "/hotel-management/logos/accor.svg" },
  { name: "The Ascott Limited", displayMain: "THE ASCOTT", displaySub: "Limited", accent: "#52b788", logoSvg: "/hotel-management/logos/the-ascott.svg" },
  { name: "Minor Hotels", displayMain: "MINOR HOTELS", displaySub: "Global Portfolio", accent: "#d49b54", sansStyle: true, logoSvg: "/hotel-management/logos/minor-hotels.png" },
  { name: "Millennium Hotels & Resorts", displayMain: "MILLENNIUM", displaySub: "Hotels & Resorts", accent: "#7f9cf5", logoSvg: "/hotel-management/logos/millennium.svg" },
  { name: "MGM Resorts International", displayMain: "MGM RESORTS", displaySub: "International", accent: "#dfac2a", sansStyle: true, logoSvg: "/hotel-management/logos/mgm-resorts.svg" },
  { name: "Banyan Group", displayMain: "BANYAN GROUP", displaySub: "Resorts & Sanctuaries", accent: "#e08e45", logoSvg: "/hotel-management/logos/banyan-group.svg" },
  { name: "Mandarin Oriental", displayMain: "MANDARIN ORIENTAL", displaySub: "Hotel Group", accent: "#e5b84b", logoSvg: "/hotel-management/logos/mandarin-oriental.svg" },
];

// H9 — Fee Structure (Slide 10 — Public Figures Confirmed)
export const feeStructureCards: FeeTier[] = [
  {
    icon: "percent",
    tag: "Recurring",
    eyebrow: "Base Management Fee",
    metric: "5%",
    metricSublabel: "of gross revenues",
    description:
      "Paid to the operator regardless of profitability to cover central overhead, oversight, and brand management.",
  },
  {
    icon: "trending_up",
    tag: "Performance-Linked",
    eyebrow: "Incentive Management Fee",
    metric: "10%",
    metricSublabel: "of adjusted gross operating profit (GOP)",
    featured: true,
    description:
      "Directly rewards the operator for driving sustained bottom-line financial performance and margin expansion.",
  },
  {
    icon: "hub",
    tag: "System Pass-Through",
    eyebrow: "Chain / System Services Fees",
    metric: "At Cost",
    metricSublabel: "CRS · Global Marketing · Loyalty · IT",
    description:
      "Additional pass-through charges covering centralised reservation systems (CRS), global marketing, loyalty programmes, and IT infrastructure.",
  },
  {
    icon: "assignment_turned_in",
    tag: "Initial Diagnostic",
    eyebrow: "One-Time Assessment Fee",
    metric: "₹2,00,000",
    metricSublabel: "+ travel expenses for 3 people",
    description:
      "Comprehensive initial on-site property assessment, operational audit, and turnaround roadmap.",
  },
];

export const feeBenefits = [
  { icon: "trending_up", label: "Higher Revenue Growth" },
  { icon: "precision_manufacturing", label: "Operational Efficiency" },
  { icon: "hotel_class", label: "Guest Experience" },
  { icon: "verified", label: "Brand Positioning" },
  { icon: "diamond", label: "Long-Term Value" },
];
