export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  orderIndex: number;
  isHero?: boolean;
  inSlideshow?: boolean;
}

export interface MetricBadge {
  id: string;
  label: string;
  value: string;
}

export interface SupportCard {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface BenefitCard {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface AttractionHook {
  id: string;
  title: string;
  highlight?: string;
}

export interface OperatingModelCard {
  id: string;
  badge: string;
  title: string;
  subtitle?: string;
  points: string[];
  /** Optional short paragraph shown on the card (used when terms are on request). */
  body?: string;
  /** Small pill shown top-right of the card. */
  tag?: string;
  tagTone?: 'emerald' | 'gold';
  /** Hide points/figures and show a button that opens the lead form. */
  detailsOnRequest?: boolean;
  ctaLabel?: string;
  /** Short uppercase model code (e.g. FOCO) sent with the lead. */
  ctaInterest?: string;
  /** Anchor id (with or without #) to link to, e.g. the investment table. */
  linkAnchor?: string;
}

export interface OperatingModelsSection {
  heading: string;
  subheading?: string;
  cards: OperatingModelCard[];
}

export interface InvestmentTermHighlight {
  id: string;
  label: string;
  value: string;
}

export interface ReturnsEstimatorConfig {
  minLakhs: number;
  maxLakhs: number;
  defaultLakhs: number;
  stepLakhs: number;
  monthlyRatePercent: number;
  annualRatePercent: number;
}

export interface InvestmentGroupRow {
  tier: string;
  cells: string[];
}

export interface InvestmentGroup {
  label: string;
  rows: InvestmentGroupRow[];
}

export interface InvestmentMergedColumn {
  afterIndex: number;
  top: string;
  bottom: string;
}

export interface InvestmentModuleSection {
  layout?: "flat" | "grouped";
  heading: string;
  accent?: string;
  subheading?: string;
  columns: string[];
  rows: string[][];
  groups?: InvestmentGroup[];
  mergedColumn?: InvestmentMergedColumn | null;
  tierKey?: string;
  footnote?: string;
  termsHighlights: InvestmentTermHighlight[];
  enableEstimator: boolean;
  estimatorConfig: ReturnsEstimatorConfig;
}

export interface StatBoxItem {
  id?: string;
  value: string;
  label: string;
  note?: string;
  highlight?: boolean;
}

export interface AboutSectionData {
  heading: string;
  legalEntity?: string;
  intro?: string;
  missionQuote?: string;
  bullets: string[];
}

export interface ProductServiceGroup {
  id: string;
  title: string;
  items: string[];
}

export interface ProductsServicesSection {
  heading: string;
  groups: ProductServiceGroup[];
  productsLine?: string;
  productBrands?: string[];
}

export interface FranchiseFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FranchisePageData {
  id?: string;
  propertyId?: string;
  createdAt?: string;
  updatedAt?: string;
  pageTitle: string;
  mainHeadline: string;
  subheading: string;
  heroImage?: string;

  // Generic Multi-Franchise CMS Fields
  brandGroup?: string;
  brandGroupLogo?: string;
  brandGroupIntro?: string;
  verticalLabel?: string;
  isComingSoon?: boolean;
  lockCurrencyInr?: boolean;
  cardLocations?: string;
  cardInvestmentLabel?: string;
  cardReturnSummary?: string;
  cardRoiLabel?: string;
  cardBullets?: string[];
  attractionHooks?: AttractionHook[];
  operatingModels?: OperatingModelsSection;
  investmentModule?: InvestmentModuleSection;
  aboutSection?: AboutSectionData;
  productsServices?: ProductsServicesSection;
  faqs?: FranchiseFaqItem[];
  contactEmail?: string;
  contactWhatsapp?: string;
  contactPhone?: string;
  contactCtaLabel?: string;
  heroAccent?: string;
  faqInitialCount?: number;
  statBoxes?: StatBoxItem[];
  galleryLabel?: string;

  // Legacy Dynamic Array Lists (kept for backwards compatibility & optional Governance section)
  heroMetrics: MetricBadge[];
  blueprintMetrics: MetricBadge[];
  ecosystemCards: SupportCard[];
  benefitCards: BenefitCard[];

  // Legacy flat fields for backward compatibility
  metric1Label?: string;
  metric1Value?: string;
  metric2Label?: string;
  metric2Value?: string;
  metric3Label?: string;
  metric3Value?: string;
  metric4Label?: string;
  metric4Value?: string;

  visionHeadline: string;
  visionDescription: string;

  metric5Label?: string;
  metric5Value?: string;
  metric6Label?: string;
  metric6Value?: string;
  metric7Label?: string;
  metric7Value?: string;
  metric8Label?: string;
  metric8Value?: string;

  ecosystemSubheading: string;
  ecosystemHeading: string;
  ecosystemDescription: string;

  support1Title?: string;
  support1Description?: string;
  support1Icon?: string;
  support2Title?: string;
  support2Description?: string;
  support2Icon?: string;
  support3Title?: string;
  support3Description?: string;
  support3Icon?: string;
  support4Title?: string;
  support4Description?: string;
  support4Icon?: string;

  benefitsSubheading: string;
  benefitsDescription: string;

  benefit1Title?: string;
  benefit1Description?: string;
  benefit1Icon?: string;
  benefit2Title?: string;
  benefit2Description?: string;
  benefit2Icon?: string;
  benefit3Title?: string;
  benefit3Description?: string;
  benefit3Icon?: string;

  nextStepsSubheading?: string;
  nextStepsDescription?: string;
  ctaButton1?: string;
  ctaButton2?: string;
  planningHeadline?: string;
  planningDescription?: string;

  galleryImages: GalleryItem[];
  sectionVisibility?: Record<string, boolean>;
}

export const DEFAULT_FRANCHISE_SECTION_VISIBILITY: Record<string, boolean> = {
  "sec-hero": true,
  "sec-stats": true,
  "sec-operating-models": true,
  "sec-investment-module": true,
  "sec-about-ps": true,
  "sec-contact": true,
  "sec-gallery": true,
  "sec-faqs": true,
  "sec-governance": false,
  // Legacy keys kept false by default on new franchises (old KPI bar / Wealth Projector retired)
  "sec-hero-metrics": false,
  "sec-vision": false,
  "sec-blueprint": false,
  "sec-ecosystem": false,
  "sec-benefits": false,
};

export const DEFAULT_ESTIMATOR_CONFIG: ReturnsEstimatorConfig = {
  minLakhs: 75,
  maxLakhs: 300,
  defaultLakhs: 100,
  stepLakhs: 25,
  monthlyRatePercent: 2,
  annualRatePercent: 24,
};

export const DEFAULT_INVESTMENT_MODULE: InvestmentModuleSection = {
  heading: "Investment Structure",
  subheading: "Transparent city-tier investment formats with structured monthly returns.",
  columns: [
    "Format & City Tier",
    "Investment Min",
    "Investment Max",
    "Area (Sq.Ft.)",
    "Monthly Protection",
    "Annual Return",
    "Gross Operating Revenue",
  ],
  rows: [],
  footnote: "Condition: Minimum Payout Protection or Gross Operating Revenue share — whichever is higher.",
  termsHighlights: [],
  enableEstimator: false,
  estimatorConfig: { ...DEFAULT_ESTIMATOR_CONFIG },
};

export const TIER_TABLE_PRESET: Pick<
  InvestmentModuleSection,
  "columns" | "rows" | "footnote" | "termsHighlights"
> = {
  columns: [
    "Format & City Tier",
    "Investment Min",
    "Investment Max",
    "Area (Sq.Ft.)",
    "Monthly Protection",
    "Annual Return",
    "GOR Share",
  ],
  rows: [
    ["Tier 1 City — Salon", "₹1 Cr", "₹1.5 Cr", "1,500+", "2.00%", "24%", "20%"],
    ["Tier 2 City — Salon", "₹75 L", "₹1 Cr", "1,500+", "2.00%", "24%", "20%"],
    ["Tier 1 City — Spa", "₹1 Cr", "₹1.5 Cr", "2,000+", "2.00%", "24%", "20%"],
    ["Tier 2 City — Spa", "₹75 L", "₹1 Cr", "2,000+", "2.00%", "24%", "20%"],
    ["Tier 1 City — Spalon (Spa & Salon)", "₹2 Cr", "₹3 Cr", "3,500+", "2.00%", "24%", "20%"],
    ["Tier 2 City — Spalon (Spa & Salon)", "₹1.5 Cr", "₹2.5 Cr", "3,500+", "2.00%", "24%", "20%"],
  ],
  footnote:
    "Condition: Minimum payout protection (2% monthly / 24% p.a.) or 20% of gross operating revenue, whichever is higher. Terms & conditions apply.",
  termsHighlights: [
    { id: "term-1", label: "Brand Fee", value: "10%" },
    { id: "term-2", label: "Refundable Security Deposit", value: "90%" },
    { id: "term-3", label: "Agreement Tenure", value: "5 Years (Renewable)" },
  ],
};

export const DEFAULT_OPERATING_MODELS: OperatingModelsSection = {
  heading: "Operating Model",
  subheading: "Clear operational ownership structured to protect your capital.",
  cards: [],
};

export const DEFAULT_ABOUT_SECTION: AboutSectionData = {
  heading: "About the Brand",
  legalEntity: "",
  intro: "",
  missionQuote: "",
  bullets: [],
};

export const DEFAULT_PRODUCTS_SERVICES: ProductsServicesSection = {
  heading: "Products & Services",
  groups: [],
  productsLine: "",
  productBrands: [],
};

export const formatInrCompact = (amount: number): string => {
  if (!amount || isNaN(amount)) return "₹0";
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(2).replace(/\.?0+$/, "")} Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(2).replace(/\.?0+$/, "")} L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
};

export const parseBulkFaqs = (rawText: string): FranchiseFaqItem[] => {
  const cleaned = rawText.replace(/\r\n/g, "\n").trim();
  if (!cleaned) return [];

  const results: FranchiseFaqItem[] = [];
  // Match Q:/Question/numbered question lines followed by A:/Answer or following paragraph
  const blocks = cleaned.split(/\n(?=(?:Q\d*[:.\s]|Question\s*\d*[:.\s]|\d+[.)]\s+))/i);

  blocks.forEach((block, idx) => {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const firstLine = lines[0]
      .replace(/^(?:Q\d*[:.\s]+|Question\s*\d*[:.\s]+|\d+[.)]\s+)/i, "")
      .trim();

    if (lines.length === 1) {
      const splitInline = firstLine.split(/\s+A[:.\s]+/i);
      if (splitInline.length >= 2) {
        results.push({
          id: `faq-${Date.now()}-${idx}`,
          question: splitInline[0].trim(),
          answer: splitInline.slice(1).join(" ").trim(),
        });
      }
      return;
    }

    const answerLines = lines.slice(1).map((line, i) =>
      i === 0 ? line.replace(/^(?:A\d*[:.\s]+|Ans(?:wer)?[:.\s]+)/i, "").trim() : line,
    );
    const answer = answerLines.filter(Boolean).join("\n").trim();
    if (firstLine && answer) {
      results.push({
        id: `faq-${Date.now()}-${idx}`,
        question: firstLine,
        answer,
      });
    }
  });

  return results;
};

export const HERO_PLACEHOLDERS = [
  { label: 'e.g. INVESTMENT', value: 'e.g. ₹75 L – ₹3 Cr' },
  { label: 'e.g. ANNUAL RETURN', value: 'e.g. 24% Per Annum' },
  { label: 'e.g. ROI PERIOD', value: 'e.g. 25 Months' },
  { label: 'e.g. MODEL', value: 'e.g. FOCO' },
];

export const BLUEPRINT_PLACEHOLDERS = [
  { label: 'e.g. INVESTMENT RANGE', value: 'e.g. ₹75 L – ₹3 Cr' },
  { label: 'e.g. MIN. INVESTMENT', value: 'e.g. ₹75 L' },
  { label: 'e.g. AGREEMENT TENURE', value: 'e.g. 5 Years' },
  { label: 'e.g. PAYOUT FREQUENCY', value: 'e.g. Monthly' },
];

export const ECOSYSTEM_PLACEHOLDERS = [
  {
    title: 'e.g. Location Scouting',
    description: 'e.g. AI-driven demographic density analysis, footfall mapping, and prime high-street commercial leasing advisory.',
  },
  {
    title: 'e.g. Architecture & Interior Design',
    description: 'e.g. End-to-end biophilic sanctuary blueprints, luxury material sourcing, and turnkey contractor supervision.',
  },
  {
    title: 'e.g. Staff & Therapist Training',
    description: 'e.g. Certified Vedic master training, clinical hygiene protocol implementation, and guest experience benchmarks.',
  },
  {
    title: 'e.g. Global Marketing & PR',
    description: 'e.g. Ultra-high-net-worth targeted digital acquisition, luxury lifestyle influencer placements, and launch events.',
  },
];

export const BENEFIT_PLACEHOLDERS = [
  {
    title: 'e.g. 100% Hands-Off Operations',
    description: 'e.g. Master operating partner runs all daily staffing, guest hospitality, and licensing. You receive passive net yield disbursements.',
  },
  {
    title: 'e.g. Institutional Brand Power',
    description: 'e.g. Immediate brand prestige with an established global reputation, recurring VIP memberships, and international client retention.',
  },
  {
    title: 'e.g. Capital Protection & Escrow',
    description: 'e.g. Institutional governance with escrow-backed capex reserves, RERA registered leases, and transparent quarterly audited books.',
  },
];

export const DEFAULT_PAGE_DATA: FranchisePageData = {
  pageTitle: '',
  mainHeadline: '',
  subheading: '',
  heroImage: '',

  brandGroup: '',
  brandGroupLogo: '',
  brandGroupIntro: '',
  verticalLabel: '',
  isComingSoon: false,
  lockCurrencyInr: true,
  cardLocations: '',
  cardInvestmentLabel: '',
  cardReturnSummary: '',
  cardRoiLabel: '',
  cardBullets: [],
  attractionHooks: [],
  operatingModels: { ...DEFAULT_OPERATING_MODELS, cards: [] },
  investmentModule: {
    ...DEFAULT_INVESTMENT_MODULE,
    columns: [...DEFAULT_INVESTMENT_MODULE.columns],
    rows: [],
    termsHighlights: [],
    estimatorConfig: { ...DEFAULT_ESTIMATOR_CONFIG },
  },
  aboutSection: { ...DEFAULT_ABOUT_SECTION, bullets: [] },
  productsServices: { ...DEFAULT_PRODUCTS_SERVICES, groups: [], productBrands: [] },
  faqs: [],
  statBoxes: [],
  contactEmail: 'info@vilaasaestates.com',
  contactWhatsapp: '',
  contactPhone: '',
  contactCtaLabel: 'Know more details',
  heroAccent: '',
  galleryLabel: '',

  heroMetrics: [],

  visionHeadline: '',
  visionDescription: '',

  blueprintMetrics: [],

  ecosystemSubheading: '',
  ecosystemHeading: '',
  ecosystemDescription: '',
  ecosystemCards: [],

  benefitsSubheading: '',
  benefitsDescription: '',
  benefitCards: [],

  galleryImages: [],
  sectionVisibility: { ...DEFAULT_FRANCHISE_SECTION_VISIBILITY },
};

export const COMMON_ICONS = [
  'storefront',
  'design_services',
  'school',
  'campaign',
  'volunteer_activism',
  'shield',
  'trending_up',
  'spa',
  'restaurant',
  'verified',
  'payments',
  'groups',
  'hotel',
  'health_and_safety',
];

export const detectIconFromKeyword = (text: string, defaultIcon: string): string => {
  const lower = text.toLowerCase();
  if (/location|site|land|scout|place|geo|city|map|destination|territory/.test(lower)) return 'storefront';
  if (/architect|design|interior|biophilic|decor|layout|plan|build|styling|blueprint/.test(lower)) return 'design_services';
  if (/train|staff|team|ayurveda|therapist|school|learn|academy|doctor|specialist|faculty/.test(lower)) return 'school';
  if (/market|brand|pr|global|campaign|promote|media|advisory|outreach|social|ad/.test(lower)) return 'campaign';
  if (/hands-off|passive|manage|operat|turnkey|foco|automation|executive|oversight/.test(lower)) return 'volunteer_activism';
  if (/escrow|secur|protect|guarantee|safe|trust|legal|rera|audit|compliance|covenant/.test(lower)) return 'shield';
  if (/return|roi|yield|profit|payout|dividend|growth|capital|wealth|cash|appreciation/.test(lower)) return 'trending_up';
  if (/spa|wellness|resort|hotel|hospitality|heal|guest|retreat|sanctuary|suite/.test(lower)) return 'spa';
  if (/food|dine|culinary|chef|restaurant|cafe|bar|kitchen|gastronomy/.test(lower)) return 'restaurant';
  if (/certif|quality|award|standard|accredit|grade|iso|star/.test(lower)) return 'verified';
  return defaultIcon;
};

/**
 * Automatically converts currency shortcuts (e.g. "inr", "rs", "rupee", "usd", "eur", "gbp")
 * into their proper symbols (e.g. "₹", "$", "€", "£").
 */
export const autoFormatCurrencySymbol = (text: string): string => {
  if (!text) return '';
  return text
    .replace(/(?:^|\b)(inr|rs\.?|rupees?)(?:\s*|(?=\d))/gi, '₹')
    .replace(/(?:^|\b)(usd|dollars?)(?:\s*|(?=\d))/gi, '$')
    .replace(/(?:^|\b)(eur|euros?)(?:\s*|(?=\d))/gi, '€')
    .replace(/(?:^|\b)(gbp|pounds?)(?:\s*|(?=\d))/gi, '£')
    .replace(/(?:^|\b)(aed|dirhams?)(?:\s*|(?=\d))/gi, 'AED ');
};

/**
 * Normalizes page data to ensure dynamic arrays are always valid arrays,
 * converting legacy flat fields if array is missing or empty.
 */
export const normalizeFranchisePageData = (
  raw: Partial<FranchisePageData> | null | undefined
): FranchisePageData => {
  if (!raw) return { ...DEFAULT_PAGE_DATA };

  const isExistingRecord = Boolean(
    raw.id ||
    raw.propertyId ||
    raw.createdAt ||
    raw.updatedAt ||
    raw.mainHeadline ||
    raw.pageTitle ||
    raw.visionDescription ||
    (Array.isArray(raw.galleryImages) && raw.galleryImages.length > 0)
  );

  // 1. Hero Metrics
  let heroMetrics: MetricBadge[] = [];
  if (Array.isArray(raw.heroMetrics)) {
    heroMetrics = raw.heroMetrics.length > 0 ? raw.heroMetrics : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.heroMetrics);
  } else {
    // Check legacy fields
    const legacyHero: MetricBadge[] = [];
    if (raw.metric1Label || raw.metric1Value) {
      legacyHero.push({ id: 'h1', label: raw.metric1Label || 'MIN. INVESTMENT', value: raw.metric1Value || '' });
    }
    if (raw.metric2Label || raw.metric2Value) {
      legacyHero.push({ id: 'h2', label: raw.metric2Label || 'ANNUAL ROI', value: raw.metric2Value || '' });
    }
    if (raw.metric3Label || raw.metric3Value) {
      legacyHero.push({ id: 'h3', label: raw.metric3Label || 'PAYBACK PERIOD', value: raw.metric3Value || '' });
    }
    if (raw.metric4Label || raw.metric4Value) {
      legacyHero.push({ id: 'h4', label: raw.metric4Label || 'MODEL', value: raw.metric4Value || '' });
    }
    heroMetrics = legacyHero.length > 0 ? legacyHero : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.heroMetrics);
  }

  // 2. Blueprint Metrics
  let blueprintMetrics: MetricBadge[] = [];
  if (Array.isArray(raw.blueprintMetrics)) {
    blueprintMetrics = raw.blueprintMetrics.length > 0 ? raw.blueprintMetrics : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.blueprintMetrics);
  } else {
    const legacyBp: MetricBadge[] = [];
    if (raw.metric5Label || raw.metric5Value) {
      legacyBp.push({ id: 'bp1', label: raw.metric5Label || 'TOTAL PROJECT COST', value: raw.metric5Value || '' });
    }
    if (raw.metric6Label || raw.metric6Value) {
      legacyBp.push({ id: 'bp2', label: raw.metric6Label || 'MIN. TICKET SIZE', value: raw.metric6Value || '' });
    }
    if (raw.metric7Label || raw.metric7Value) {
      legacyBp.push({ id: 'bp3', label: raw.metric7Label || 'LOCK-IN PERIOD', value: raw.metric7Value || '' });
    }
    if (raw.metric8Label || raw.metric8Value) {
      legacyBp.push({ id: 'bp4', label: raw.metric8Label || 'YIELD PAYOUT', value: raw.metric8Value || '' });
    }
    blueprintMetrics = legacyBp.length > 0 ? legacyBp : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.blueprintMetrics);
  }

  // 3. Ecosystem Cards
  let ecosystemCards: SupportCard[] = [];
  if (Array.isArray(raw.ecosystemCards)) {
    ecosystemCards = raw.ecosystemCards.length > 0 ? raw.ecosystemCards : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.ecosystemCards);
  } else {
    const legacyEco: SupportCard[] = [];
    if (raw.support1Title) {
      legacyEco.push({
        id: 'eco1',
        title: raw.support1Title,
        description: raw.support1Description || '',
        icon: raw.support1Icon || 'storefront',
      });
    }
    if (raw.support2Title) {
      legacyEco.push({
        id: 'eco2',
        title: raw.support2Title,
        description: raw.support2Description || '',
        icon: raw.support2Icon || 'design_services',
      });
    }
    if (raw.support3Title) {
      legacyEco.push({
        id: 'eco3',
        title: raw.support3Title,
        description: raw.support3Description || '',
        icon: raw.support3Icon || 'school',
      });
    }
    if (raw.support4Title) {
      legacyEco.push({
        id: 'eco4',
        title: raw.support4Title,
        description: raw.support4Description || '',
        icon: raw.support4Icon || 'campaign',
      });
    }
    ecosystemCards = legacyEco.length > 0 ? legacyEco : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.ecosystemCards);
  }

  // 4. Benefit Cards
  let benefitCards: BenefitCard[] = [];
  if (Array.isArray(raw.benefitCards)) {
    benefitCards = raw.benefitCards.length > 0 ? raw.benefitCards : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.benefitCards);
  } else {
    const legacyBen: BenefitCard[] = [];
    if (raw.benefit1Title) {
      legacyBen.push({
        id: 'ben1',
        title: raw.benefit1Title,
        description: raw.benefit1Description || '',
        icon: raw.benefit1Icon || 'volunteer_activism',
      });
    }
    if (raw.benefit2Title) {
      legacyBen.push({
        id: 'ben2',
        title: raw.benefit2Title,
        description: raw.benefit2Description || '',
        icon: raw.benefit2Icon || 'shield',
      });
    }
    if (raw.benefit3Title) {
      legacyBen.push({
        id: 'ben3',
        title: raw.benefit3Title,
        description: raw.benefit3Description || '',
        icon: raw.benefit3Icon || 'trending_up',
      });
    }
    benefitCards = legacyBen.length > 0 ? legacyBen : (isExistingRecord ? [] : DEFAULT_PAGE_DATA.benefitCards);
  }

  // 5. Gallery Images & Hero Image Sync
  const rawGallery = Array.isArray(raw.galleryImages) ? raw.galleryImages : [];
  const heroImage = raw.heroImage || rawGallery.find((g) => g.isHero)?.url || '';
  const galleryImages: GalleryItem[] = rawGallery.map((g, idx) => ({
    id: g.id || `gal-${idx}`,
    url: g.url || '',
    caption: g.caption || '',
    orderIndex: typeof g.orderIndex === 'number' ? g.orderIndex : idx,
    isHero: Boolean(g.isHero || (heroImage && g.url === heroImage)),
    inSlideshow: Boolean(g.inSlideshow),
  }));

  // 6. Section Visibility
  const sectionVisibility = raw.sectionVisibility && typeof raw.sectionVisibility === 'object'
    ? { ...DEFAULT_FRANCHISE_SECTION_VISIBILITY, ...raw.sectionVisibility }
    : { ...DEFAULT_FRANCHISE_SECTION_VISIBILITY };

  // 7. Generic Multi-Franchise CMS Structured Fields
  const cardBullets = Array.isArray(raw.cardBullets)
    ? raw.cardBullets.map((b) => String(b)).filter((b) => b.trim().length > 0)
    : [];

  const attractionHooks: AttractionHook[] = Array.isArray(raw.attractionHooks)
    ? raw.attractionHooks.map((h, idx) => ({
        id: h?.id || `hook-${idx}`,
        title: h?.title || '',
        highlight: h?.highlight || '',
      }))
    : [];

  const rawOp = raw.operatingModels;
  const operatingModels: OperatingModelsSection = {
    heading: rawOp?.heading || DEFAULT_OPERATING_MODELS.heading,
    subheading: rawOp?.subheading ?? DEFAULT_OPERATING_MODELS.subheading,
    cards: Array.isArray(rawOp?.cards)
      ? rawOp.cards.map((c, idx) => ({
          id: c?.id || `model-${idx}`,
          badge: c?.badge || '',
          title: c?.title || '',
          subtitle: c?.subtitle || '',
          points: Array.isArray(c?.points) ? c.points.map((p) => String(p)) : [],
          body: c?.body || '',
          tag: c?.tag || '',
          tagTone: c?.tagTone === 'gold' ? 'gold' : 'emerald',
          detailsOnRequest: c?.detailsOnRequest === true,
          ctaLabel: c?.ctaLabel || '',
          ctaInterest: c?.ctaInterest || '',
          linkAnchor: c?.linkAnchor || '',
        }))
      : [],
  };

  const rawInv = raw.investmentModule;
  const normalizedGroups: InvestmentGroup[] = Array.isArray(rawInv?.groups)
    ? rawInv.groups.map((g) => ({
        label: g?.label ? String(g.label) : '',
        rows: Array.isArray(g?.rows)
          ? g.rows.map((r) => ({
              tier: r?.tier ? String(r.tier) : '',
              cells: Array.isArray(r?.cells) ? r.cells.map((c) => String(c ?? '')) : [],
            }))
          : [],
      }))
    : [];
  const rawMerged = rawInv?.mergedColumn;
  const normalizedMerged: InvestmentMergedColumn | null =
    rawMerged && typeof rawMerged.afterIndex === 'number'
      ? {
          afterIndex: rawMerged.afterIndex,
          top: rawMerged.top ? String(rawMerged.top) : '',
          bottom: rawMerged.bottom ? String(rawMerged.bottom) : '',
        }
      : null;

  const investmentModule: InvestmentModuleSection = {
    layout: rawInv?.layout === 'grouped' ? 'grouped' : 'flat',
    heading: rawInv?.heading || DEFAULT_INVESTMENT_MODULE.heading,
    accent: rawInv?.accent || '',
    subheading: rawInv?.subheading ?? DEFAULT_INVESTMENT_MODULE.subheading,
    columns:
      Array.isArray(rawInv?.columns) && rawInv.columns.length > 0
        ? rawInv.columns.map((c) => String(c))
        : [...DEFAULT_INVESTMENT_MODULE.columns],
    rows: Array.isArray(rawInv?.rows)
      ? rawInv.rows.map((r) => (Array.isArray(r) ? r.map((cell) => String(cell ?? '')) : []))
      : [],
    groups: normalizedGroups,
    mergedColumn: normalizedMerged,
    tierKey: rawInv?.tierKey || '',
    footnote: rawInv?.footnote ?? DEFAULT_INVESTMENT_MODULE.footnote,
    termsHighlights: Array.isArray(rawInv?.termsHighlights)
      ? rawInv.termsHighlights.map((t, idx) => ({
          id: t?.id || `term-${idx}`,
          label: t?.label || '',
          value: t?.value || '',
        }))
      : [],
    enableEstimator: Boolean(rawInv?.enableEstimator),
    estimatorConfig: {
      ...DEFAULT_ESTIMATOR_CONFIG,
      ...(rawInv?.estimatorConfig || {}),
    },
  };

  const rawAbout = raw.aboutSection;
  const aboutSection: AboutSectionData = {
    heading: rawAbout?.heading || DEFAULT_ABOUT_SECTION.heading,
    legalEntity: rawAbout?.legalEntity || '',
    intro: rawAbout?.intro || '',
    missionQuote: rawAbout?.missionQuote || '',
    bullets: Array.isArray(rawAbout?.bullets)
      ? rawAbout.bullets.map((b) => String(b))
      : [],
  };

  const rawPs = raw.productsServices;
  const productsServices: ProductsServicesSection = {
    heading: rawPs?.heading || DEFAULT_PRODUCTS_SERVICES.heading,
    groups: Array.isArray(rawPs?.groups)
      ? rawPs.groups.map((g, idx) => ({
          id: g?.id || `ps-${idx}`,
          title: g?.title || '',
          items: Array.isArray(g?.items) ? g.items.map((item) => String(item)) : [],
        }))
      : [],
    productsLine: rawPs?.productsLine || '',
    productBrands: Array.isArray(rawPs?.productBrands)
      ? rawPs.productBrands.map((b) => String(b)).filter(Boolean)
      : [],
  };

  const statBoxes: StatBoxItem[] = Array.isArray(raw.statBoxes)
    ? raw.statBoxes.slice(0, 4).map((s, idx) => ({
        id: s?.id || `stat-${idx}`,
        value: s?.value ? String(s.value) : '',
        label: s?.label ? String(s.label) : '',
        note: s?.note ? String(s.note) : '',
        highlight: s?.highlight === true,
      }))
    : [];

  const faqs: FranchiseFaqItem[] = Array.isArray(raw.faqs)
    ? raw.faqs.map((f, idx) => ({
        id: f?.id || `faq-${idx}`,
        question: f?.question || '',
        answer: f?.answer || '',
      }))
    : [];

  return {
    ...DEFAULT_PAGE_DATA,
    ...raw,
    brandGroup: raw.brandGroup || '',
    brandGroupLogo: raw.brandGroupLogo || '',
    brandGroupIntro: raw.brandGroupIntro || '',
    verticalLabel: raw.verticalLabel || '',
    isComingSoon: Boolean(raw.isComingSoon),
    lockCurrencyInr: raw.lockCurrencyInr !== undefined ? Boolean(raw.lockCurrencyInr) : true,
    cardLocations: raw.cardLocations || '',
    cardInvestmentLabel: raw.cardInvestmentLabel || '',
    cardReturnSummary: raw.cardReturnSummary || '',
    cardRoiLabel: raw.cardRoiLabel || '',
    cardBullets,
    attractionHooks,
    operatingModels,
    investmentModule,
    aboutSection,
    productsServices,
    faqs,
    contactEmail: raw.contactEmail ?? DEFAULT_PAGE_DATA.contactEmail,
    contactWhatsapp: raw.contactWhatsapp || '',
    contactPhone: raw.contactPhone || '',
    contactCtaLabel: raw.contactCtaLabel || DEFAULT_PAGE_DATA.contactCtaLabel,
    heroAccent: raw.heroAccent || '',
    faqInitialCount: typeof raw.faqInitialCount === 'number' && raw.faqInitialCount > 0 ? raw.faqInitialCount : undefined,
    statBoxes,
    galleryLabel: raw.galleryLabel || '',
    heroImage,
    heroMetrics,
    blueprintMetrics,
    ecosystemCards,
    benefitCards,
    galleryImages,
    sectionVisibility,
  };
};

/**
 * Prepares payload for saving by populating both dynamic arrays, generic CMS blocks, and legacy fields.
 */
export const prepareFranchisePagePayload = (data: FranchisePageData): FranchisePageData => {
  const heroItem = data.galleryImages.find((g) => g.isHero);
  const heroImage = heroItem?.url || data.heroImage || (data.galleryImages[0]?.url || '');

  const cleanedCardBullets = (data.cardBullets || [])
    .map((b) => b.trim())
    .filter(Boolean);

  const cleanedHooks = (data.attractionHooks || [])
    .filter((h) => h.title.trim() || (h.highlight && h.highlight.trim()))
    .map((h, idx) => ({
      id: h.id || `hook-${idx}`,
      title: h.title.trim(),
      highlight: h.highlight?.trim() || '',
    }));

  const cleanedOpModels: OperatingModelsSection = {
    heading: data.operatingModels?.heading?.trim() || DEFAULT_OPERATING_MODELS.heading,
    subheading: data.operatingModels?.subheading?.trim() || '',
    cards: (data.operatingModels?.cards || [])
      .filter((c) => c.title.trim() || c.points.some((p) => p.trim()) || c.body?.trim())
      .map((c, idx) => ({
        id: c.id || `model-${idx}`,
        badge: c.badge?.trim() || '',
        title: c.title.trim(),
        subtitle: c.subtitle?.trim() || '',
        points: c.points.map((p) => p.trim()).filter(Boolean),
        body: c.body?.trim() || '',
        tag: c.tag?.trim() || '',
        tagTone: c.tagTone === 'gold' ? 'gold' : 'emerald',
        detailsOnRequest: c.detailsOnRequest === true,
        ctaLabel: c.ctaLabel?.trim() || '',
        ctaInterest: (c.ctaInterest || '').trim().toUpperCase(),
        linkAnchor: c.linkAnchor?.trim() || '',
      })),
  };

  const invCols = (data.investmentModule?.columns || []).map((c) => c.trim());
  const dataColCount = Math.max(0, invCols.length - 2);
  const cleanedGroups: InvestmentGroup[] = (data.investmentModule?.groups || [])
    .filter((g) => g.label.trim() || g.rows.some((r) => r.tier.trim() || r.cells.some((c) => c.trim())))
    .map((g) => ({
      label: g.label.trim(),
      rows: g.rows
        .filter((r) => r.tier.trim() || r.cells.some((c) => c.trim()))
        .map((r) => ({
          tier: r.tier.trim(),
          cells: Array.from({ length: dataColCount }, (_, idx) => (r.cells[idx] ?? '').trim()),
        })),
    }));
  const rawMergedOut = data.investmentModule?.mergedColumn;
  const cleanedMerged: InvestmentMergedColumn | null =
    rawMergedOut && (rawMergedOut.top.trim() || rawMergedOut.bottom.trim())
      ? {
          afterIndex: Math.max(1, Math.floor(Number(rawMergedOut.afterIndex) || 1)),
          top: rawMergedOut.top.trim(),
          bottom: rawMergedOut.bottom.trim(),
        }
      : null;

  const cleanedInvModule: InvestmentModuleSection = {
    layout: data.investmentModule?.layout === 'grouped' ? 'grouped' : 'flat',
    heading: data.investmentModule?.heading?.trim() || DEFAULT_INVESTMENT_MODULE.heading,
    accent: data.investmentModule?.accent?.trim() || '',
    subheading: data.investmentModule?.subheading?.trim() || '',
    columns: invCols,
    rows: (data.investmentModule?.rows || [])
      .filter((row) => row.some((cell) => cell.trim().length > 0))
      .map((row) =>
        invCols.map((_, colIdx) => (row[colIdx] ?? '').trim()),
      ),
    groups: cleanedGroups,
    mergedColumn: cleanedMerged,
    tierKey: data.investmentModule?.tierKey?.trim() || '',
    footnote: data.investmentModule?.footnote?.trim() || '',
    termsHighlights: (data.investmentModule?.termsHighlights || [])
      .filter((t) => t.label.trim() || t.value.trim())
      .map((t, idx) => ({
        id: t.id || `term-${idx}`,
        label: t.label.trim(),
        value: t.value.trim(),
      })),
    enableEstimator: Boolean(data.investmentModule?.enableEstimator),
    estimatorConfig: {
      ...DEFAULT_ESTIMATOR_CONFIG,
      ...(data.investmentModule?.estimatorConfig || {}),
    },
  };

  const cleanedAbout: AboutSectionData = {
    heading: data.aboutSection?.heading?.trim() || DEFAULT_ABOUT_SECTION.heading,
    legalEntity: data.aboutSection?.legalEntity?.trim() || '',
    intro: data.aboutSection?.intro?.trim() || '',
    missionQuote: data.aboutSection?.missionQuote?.trim() || '',
    bullets: (data.aboutSection?.bullets || []).map((b) => b.trim()).filter(Boolean),
  };

  const cleanedPs: ProductsServicesSection = {
    heading: data.productsServices?.heading?.trim() || DEFAULT_PRODUCTS_SERVICES.heading,
    groups: (data.productsServices?.groups || [])
      .filter((g) => g.title.trim() || g.items.some((i) => i.trim()))
      .map((g, idx) => ({
        id: g.id || `ps-${idx}`,
        title: g.title.trim(),
        items: g.items.map((i) => i.trim()).filter(Boolean),
      })),
    productsLine: data.productsServices?.productsLine?.trim() || '',
    productBrands: (data.productsServices?.productBrands || [])
      .map((b) => b.trim())
      .filter(Boolean),
  };

  const cleanedStatBoxes: StatBoxItem[] = (data.statBoxes || [])
    .slice(0, 4)
    .filter((s) => s.value.trim() || s.label.trim())
    .map((s, idx) => ({
      id: s.id || `stat-${idx}`,
      value: s.value.trim(),
      label: s.label.trim(),
      note: s.note?.trim() || '',
      highlight: s.highlight === true,
    }));

  const cleanedFaqs = (data.faqs || [])
    .filter((f) => f.question.trim() && f.answer.trim())
    .map((f, idx) => ({
      id: f.id || `faq-${idx}`,
      question: f.question.trim(),
      answer: f.answer.trim(),
    }));

  const payload: FranchisePageData = {
    ...data,
    brandGroup: data.brandGroup?.trim() || '',
    brandGroupLogo: data.brandGroupLogo?.trim() || '',
    brandGroupIntro: data.brandGroupIntro?.trim() || '',
    verticalLabel: data.verticalLabel?.trim() || '',
    isComingSoon: Boolean(data.isComingSoon),
    lockCurrencyInr: data.lockCurrencyInr !== undefined ? Boolean(data.lockCurrencyInr) : true,
    cardLocations: data.cardLocations?.trim() || '',
    cardInvestmentLabel: data.cardInvestmentLabel?.trim() || '',
    cardReturnSummary: data.cardReturnSummary?.trim() || '',
    cardRoiLabel: data.cardRoiLabel?.trim() || '',
    cardBullets: cleanedCardBullets,
    attractionHooks: cleanedHooks,
    operatingModels: cleanedOpModels,
    investmentModule: cleanedInvModule,
    aboutSection: cleanedAbout,
    productsServices: cleanedPs,
    faqs: cleanedFaqs,
    contactEmail: data.contactEmail?.trim() || '',
    contactWhatsapp: data.contactWhatsapp?.trim() || '',
    contactPhone: data.contactPhone?.trim() || '',
    contactCtaLabel: data.contactCtaLabel?.trim() || 'Know more details',
    heroAccent: data.heroAccent?.trim() || null,
    faqInitialCount: data.faqInitialCount && data.faqInitialCount > 0 ? Math.floor(data.faqInitialCount) : null,
    statBoxes: cleanedStatBoxes,
    galleryLabel: data.galleryLabel?.trim() || null,
    heroImage,
    sectionVisibility: data.sectionVisibility || DEFAULT_FRANCHISE_SECTION_VISIBILITY,
    metric1Label: data.heroMetrics[0]?.label || '',
    metric1Value: data.heroMetrics[0]?.value || '',
    metric2Label: data.heroMetrics[1]?.label || '',
    metric2Value: data.heroMetrics[1]?.value || '',
    metric3Label: data.heroMetrics[2]?.label || '',
    metric3Value: data.heroMetrics[2]?.value || '',
    metric4Label: data.heroMetrics[3]?.label || '',
    metric4Value: data.heroMetrics[3]?.value || '',

    metric5Label: data.blueprintMetrics[0]?.label || '',
    metric5Value: data.blueprintMetrics[0]?.value || '',
    metric6Label: data.blueprintMetrics[1]?.label || '',
    metric6Value: data.blueprintMetrics[1]?.value || '',
    metric7Label: data.blueprintMetrics[2]?.label || '',
    metric7Value: data.blueprintMetrics[2]?.value || '',
    metric8Label: data.blueprintMetrics[3]?.label || '',
    metric8Value: data.blueprintMetrics[3]?.value || '',

    support1Title: data.ecosystemCards[0]?.title || '',
    support1Description: data.ecosystemCards[0]?.description || '',
    support1Icon: data.ecosystemCards[0]?.icon || 'storefront',
    support2Title: data.ecosystemCards[1]?.title || '',
    support2Description: data.ecosystemCards[1]?.description || '',
    support2Icon: data.ecosystemCards[1]?.icon || 'design_services',
    support3Title: data.ecosystemCards[2]?.title || '',
    support3Description: data.ecosystemCards[2]?.description || '',
    support3Icon: data.ecosystemCards[2]?.icon || 'school',
    support4Title: data.ecosystemCards[3]?.title || '',
    support4Description: data.ecosystemCards[3]?.description || '',
    support4Icon: data.ecosystemCards[3]?.icon || 'campaign',

    benefit1Title: data.benefitCards[0]?.title || '',
    benefit1Description: data.benefitCards[0]?.description || '',
    benefit1Icon: data.benefitCards[0]?.icon || 'volunteer_activism',
    benefit2Title: data.benefitCards[1]?.title || '',
    benefit2Description: data.benefitCards[1]?.description || '',
    benefit2Icon: data.benefitCards[1]?.icon || 'shield',
    benefit3Title: data.benefitCards[2]?.title || '',
    benefit3Description: data.benefitCards[2]?.description || '',
    benefit3Icon: data.benefitCards[2]?.icon || 'trending_up',
  };

  return payload;
};

/* -------------------------------------------------------------------------- */
/*                           SMART PRESET ARRAYS                              */
/* -------------------------------------------------------------------------- */

export interface Preset {
  label: string;
  value?: string;
  icon?: string;
}

/** Hero metric badge presets (Section 2 — Franchise) */
export const FRANCHISE_BADGE_PRESETS: Preset[] = [
  { label: 'MIN. INVESTMENT' },
  { label: 'ANNUAL ROI' },
  { label: 'PAYBACK PERIOD' },
  { label: 'FRANCHISE MODEL' },
  { label: 'PROJECTED IRR' },
  { label: 'LOCK-IN PERIOD' },
  { label: 'YIELD PAYOUT' },
  { label: 'OCCUPANCY RATE' },
  { label: 'NO. OF UNITS' },
  { label: 'LAUNCH YEAR' },
];

/** Blueprint metric presets (Section 4 — Franchise) */
export const BLUEPRINT_PRESETS: Preset[] = [
  { label: 'TOTAL PROJECT COST' },
  { label: 'MIN. TICKET SIZE' },
  { label: 'BASE FRANCHISE FEE' },
  { label: 'LOCK-IN PERIOD' },
  { label: 'YIELD PAYOUT FREQUENCY' },
  { label: 'CONSTRUCTION TIMELINE' },
  { label: 'BREAKEVEN PERIOD' },
  { label: 'MANAGEMENT FEE' },
  { label: 'REVENUE SHARE' },
  { label: 'NET RENTAL YIELD' },
  { label: '2025 MARKET SIZE / GDV' },
];

/** Ecosystem support card presets (Section 5 — Franchise) */
export const ECOSYSTEM_CARD_PRESETS: Preset[] = [
  { label: 'Location Scouting', icon: 'storefront' },
  { label: 'Architecture & Interior Design', icon: 'design_services' },
  { label: 'Staff & Therapist Training', icon: 'school' },
  { label: 'Global Marketing & PR', icon: 'campaign' },
  { label: 'Legal & Compliance', icon: 'shield' },
  { label: 'Technology & POS', icon: 'devices' },
  { label: 'Supply Chain Management', icon: 'local_shipping' },
  { label: 'Revenue Management', icon: 'trending_up' },
  { label: 'Guest Experience Standards', icon: 'spa' },
  { label: 'Quality Assurance', icon: 'verified' },
];

/** Benefit card presets (Section 6 — Franchise) */
export const BENEFIT_CARD_PRESETS: Preset[] = [
  { label: '100% Hands-Off Operations', icon: 'volunteer_activism' },
  { label: 'Institutional Brand Power', icon: 'verified' },
  { label: 'Capital Protection & Escrow', icon: 'shield' },
  { label: 'Monthly Payout Distributions', icon: 'payments' },
  { label: 'Global Investor Network', icon: 'groups' },
  { label: 'SOP-Driven Operations', icon: 'gavel' },
  { label: 'Transparent ERP & CCTV Access', icon: 'receipt_long' },
  { label: 'Exit Liquidity Options', icon: 'trending_up' },
];

/** At-a-Glance spec presets (Section 3 — Property) */
export const SPEC_PRESETS: Preset[] = [
  { label: 'BUILT-UP AREA' },
  { label: 'PLOT AREA' },
  { label: 'BEDROOMS' },
  { label: 'BATHROOMS' },
  { label: 'FURNISHING' },
  { label: 'OWNERSHIP TYPE' },
  { label: 'STARTING PRICE' },
  { label: 'PRICE PER SQ.FT.' },
  { label: 'BOOKING AMOUNT' },
  { label: 'MAINTENANCE CHARGES' },
  { label: 'FLOOR' },
  { label: 'PARKING' },
  { label: 'FACING DIRECTION' },
  { label: 'CARPET AREA' },
  { label: 'BALCONIES' },
  { label: 'POSSESSION DATE' },
];

/** Financial intelligence metric presets (Section 4 — Property) */
export const FINANCIAL_METRIC_PRESETS: Preset[] = [
  { label: 'PROJECTED IRR', icon: 'trending_up' },
  { label: '2025 MARKET SIZE / GDV', icon: 'monitoring' },
  { label: 'CAPITAL GROWTH TIMELINE', icon: 'timelapse' },
  { label: 'ANNUAL APPRECIATION', icon: 'trending_up' },
  { label: 'NET RENTAL YIELD', icon: 'payments' },
  { label: 'BREAKEVEN TIMELINE', icon: 'timelapse' },
  { label: 'CAPITAL GAINS OUTLOOK', icon: 'savings' },
  { label: 'GROSS RENTAL INCOME', icon: 'payments' },
  { label: 'STAMP DUTY SAVINGS', icon: 'receipt_long' },
];

/** Unit configuration type presets (Section 5 — Property) */
export const UNIT_TYPE_PRESETS: Preset[] = [
  { label: 'Studio' },
  { label: '1 BHK' },
  { label: '2 BHK' },
  { label: '3 BHK' },
  { label: '4 BHK' },
  { label: '5 BHK' },
  { label: 'Penthouse' },
  { label: 'Duplex' },
  { label: 'Triplex' },
  { label: 'Villa' },
  { label: 'Plot' },
  { label: 'Farmhouse' },
];

/** Amenity presets (Section 7 — Property) */
export const AMENITY_PRESETS: Preset[] = [
  { label: 'Spa & Wellness Sanctuary', icon: 'spa' },
  { label: 'Waterfront Living & Water Body', icon: 'water' },
  { label: 'Ocean Waves & Vitality Pool', icon: 'waves' },
  { label: 'Eco & Biophilic Green Sanctuary', icon: 'eco' },
  { label: 'Fine Dining & Organic Restaurant', icon: 'restaurant' },
  { label: 'Swimming Pool', icon: 'pool' },
  { label: 'Gymnasium / Fitness Center', icon: 'fitness_center' },
  { label: 'Yoga & Meditation Studio', icon: 'self_improvement' },
  { label: 'Ayurveda & Healing Sanctuary', icon: 'healing' },
  { label: 'Clubhouse & Lounge', icon: 'cottage' },
  { label: 'Private Beach Access', icon: 'beach_access' },
  { label: 'Boat Club & Marina', icon: 'directions_boat' },
  { label: 'Helipad Access', icon: 'helicopter' },
  { label: 'Tennis & Padel Court', icon: 'sports_tennis' },
  { label: 'Championship Golf Course', icon: 'golf_course' },
  { label: 'Concierge & Butler Service', icon: 'room_service' },
  { label: 'Valet Parking', icon: 'local_parking' },
  { label: 'EV Fast-Charging Supercharger', icon: 'ev_station' },
  { label: 'Solar Power Microgrid', icon: 'solar_power' },
  { label: 'Crestron Smart Home Automation', icon: 'settings_remote' },
  { label: 'High-Speed Fiber WiFi', icon: 'wifi' },
  { label: '24/7 Security & CCTV', icon: 'security' },
  { label: 'Gated Biometric Security', icon: 'shield' },
  { label: 'Kids Adventure Play Park', icon: 'child_care' },
  { label: 'Private Garden & Botanical Landscape', icon: 'park' },
  { label: 'Executive Business Center', icon: 'business_center' },
  { label: 'Private Dolby Cinema', icon: 'theaters' },
  { label: 'Pet-Friendly Park & Spa', icon: 'pets' },
  { label: 'Central HVAC & Air Purification', icon: 'air' },
];

/** Nearby place category presets (Section 8 — Property) */
export const NEARBY_CATEGORY_PRESETS = [
  'Airport',
  'Hospital / Medical Centre',
  'International School',
  'Shopping Mall',
  'Beach / Waterfront',
  'Golf Course',
  'Metro / Transit Hub',
  'Business District',
  'National Park / Nature Reserve',
  'Heritage Site',
  'Fine Dining / Marina',
];

export const NEARBY_PLACE_PRESETS: Preset[] = [
  { label: 'International Airport', value: 'Airport', icon: 'flight' },
  { label: 'Metro / Transit Hub', value: 'Metro', icon: 'train' },
  { label: 'Super-Speciality Hospital', value: 'Hospital', icon: 'local_hospital' },
  { label: 'International School', value: 'School', icon: 'school' },
  { label: 'Pristine Beach / Waterfront', value: 'Beach', icon: 'beach_access' },
  { label: 'Luxury Shopping Mall', value: 'Shopping', icon: 'shopping_bag' },
  { label: 'Fine Dining Promenade', value: 'Dining', icon: 'restaurant' },
  { label: 'Yacht Club & Marina', value: 'Leisure', icon: 'directions_boat' },
  { label: 'Championship Golf Course', value: 'Golf', icon: 'sports_golf' },
  { label: 'Central Business District (CBD)', value: 'Business', icon: 'business_center' },
  { label: 'National Park / Wildlife Sanctuary', value: 'Nature', icon: 'forest' },
  { label: 'Heritage Fort & Cultural Site', value: 'Heritage', icon: 'castle' },
];

export const NEARBY_CATEGORY_OPTIONS = [
  { value: 'Airport', label: 'Airport', icon: 'flight' },
  { value: 'Metro', label: 'Metro / Transit', icon: 'train' },
  { value: 'Hospital', label: 'Hospital / Medical', icon: 'local_hospital' },
  { value: 'School', label: 'School / Academy', icon: 'school' },
  { value: 'Beach', label: 'Beach / Waterfront', icon: 'beach_access' },
  { value: 'Shopping', label: 'Shopping Mall', icon: 'shopping_bag' },
  { value: 'Dining', label: 'Fine Dining', icon: 'restaurant' },
  { value: 'Leisure', label: 'Yacht Club / Marina', icon: 'directions_boat' },
  { value: 'Golf', label: 'Golf Course', icon: 'sports_golf' },
  { value: 'Business', label: 'Business District', icon: 'business_center' },
  { value: 'Nature', label: 'Nature / Park', icon: 'forest' },
  { value: 'Heritage', label: 'Heritage Site', icon: 'castle' },
  { value: 'Transit', label: 'General Landmark', icon: 'near_me' },
];

export const COMMON_NEARBY_ICONS = [
  { label: "Flight / Airport", icon: "flight" },
  { label: "Helipad", icon: "helicopter" },
  { label: "Train / Metro", icon: "train" },
  { label: "Subway / Transit", icon: "subway" },
  { label: "Car / Drive", icon: "directions_car" },
  { label: "Navigation / Near Me", icon: "near_me" },
  { label: "Beach / Coast", icon: "beach_access" },
  { label: "Water / Ocean", icon: "water" },
  { label: "Boat / Marina", icon: "directions_boat" },
  { label: "Sailing / Yacht", icon: "sailing" },
  { label: "Hospital / Healthcare", icon: "local_hospital" },
  { label: "Medical / Clinic", icon: "medical_services" },
  { label: "School / Education", icon: "school" },
  { label: "Shopping / Retail", icon: "shopping_bag" },
  { label: "Storefront / Mall", icon: "storefront" },
  { label: "Dining / Restaurant", icon: "restaurant" },
  { label: "Cafe / Coffee", icon: "local_cafe" },
  { label: "Lounge / Bar", icon: "local_bar" },
  { label: "Golf Course", icon: "sports_golf" },
  { label: "Tennis Court", icon: "sports_tennis" },
  { label: "Stadium / Arena", icon: "stadium" },
  { label: "Business / CBD", icon: "business_center" },
  { label: "Tower / High-Rise", icon: "apartment" },
  { label: "Forest / Nature", icon: "forest" },
  { label: "Park / Garden", icon: "park" },
  { label: "Castle / Heritage", icon: "castle" },
  { label: "Museum / Gallery", icon: "museum" },
  { label: "Temple / Shrine", icon: "temple_hindu" },
  { label: "Church / Cathedral", icon: "church" },
  { label: "Map Pin / Location", icon: "location_on" },
  { label: "Star / Landmark", icon: "star" },
];

export const getNearbyCategoryIcon = (category: string): string => {
  switch (category) {
    case "Airport": return "flight";
    case "Metro": return "train";
    case "Hospital": return "local_hospital";
    case "School": return "school";
    case "Beach": return "beach_access";
    case "Shopping": return "shopping_bag";
    case "Dining": return "restaurant";
    case "Leisure": return "directions_boat";
    case "Golf": return "sports_golf";
    case "Business": return "business_center";
    case "Nature": return "forest";
    case "Heritage": return "castle";
    default: return "near_me";
  }
};

/* -------------------------------------------------------------------------- */
/*                         CURRENCY INPUT FORMATTER                           */
/* -------------------------------------------------------------------------- */

/**
 * Formats a raw numeric string with commas for thousand separators.
 * e.g. "15000000" → "15,000,000"
 * Preserves decimal places, non-numeric prefixes like "₹", and units like "Cr" or "Lakh".
 */
export const formatCurrencyInput = (raw: string): string => {
  if (!raw) return '';

  // Extract leading non-numeric prefix characters (e.g. "₹", "$", "AED ", "£", "€")
  const prefixMatch = raw.match(/^[^0-9]*/);
  const prefix = prefixMatch ? prefixMatch[0] : '';
  const rest = raw.slice(prefix.length);

  // If user typed shorthand with letters like 'Cr' or 'Lakh' or 'L'
  if (/[a-zA-Z]/.test(rest)) {
    return raw;
  }

  // Remove all existing commas from the numeric portion before re-formatting
  const cleanNumber = rest.replace(/,/g, '');

  // Split on decimal if present
  const [intPart, decPart] = cleanNumber.split('.');
  const formatted = (intPart || '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return prefix + formatted + (decPart !== undefined ? '.' + decPart : '');
};
