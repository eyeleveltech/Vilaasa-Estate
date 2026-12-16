import { z } from "zod";

export const FranchisePageSchema = z.object({
  pageTitle: z.string().max(255).optional().nullable(),
  mainHeadline: z.string().max(255).optional().nullable(),
  subheading: z.string().optional().nullable(),
  heroImage: z.string().max(1000).optional().nullable(),

  heroMetrics: z.array(z.any()).optional().nullable(),
  blueprintMetrics: z.array(z.any()).optional().nullable(),
  ecosystemCards: z.array(z.any()).optional().nullable(),
  benefitCards: z.array(z.any()).optional().nullable(),
  sectionVisibility: z.record(z.boolean()).optional().nullable(),

  metric1Label: z.string().max(100).optional().nullable(),
  metric1Value: z.string().max(100).optional().nullable(),
  metric2Label: z.string().max(100).optional().nullable(),
  metric2Value: z.string().max(100).optional().nullable(),
  metric3Label: z.string().max(100).optional().nullable(),
  metric3Value: z.string().max(100).optional().nullable(),
  metric4Label: z.string().max(100).optional().nullable(),
  metric4Value: z.string().max(100).optional().nullable(),

  visionHeadline: z.string().max(255).optional().nullable(),
  visionDescription: z.string().optional().nullable(),

  stat1Label: z.string().max(100).optional().nullable(),
  stat1Value: z.string().max(100).optional().nullable(),
  stat2Label: z.string().max(100).optional().nullable(),
  stat2Value: z.string().max(100).optional().nullable(),
  stat3Label: z.string().max(100).optional().nullable(),
  stat3Value: z.string().max(100).optional().nullable(),

  metric5Label: z.string().max(100).optional().nullable(),
  metric5Value: z.string().max(100).optional().nullable(),
  metric6Label: z.string().max(100).optional().nullable(),
  metric6Value: z.string().max(100).optional().nullable(),
  metric7Label: z.string().max(100).optional().nullable(),
  metric7Value: z.string().max(100).optional().nullable(),
  metric8Label: z.string().max(100).optional().nullable(),
  metric8Value: z.string().max(100).optional().nullable(),

  planningHeadline: z.string().max(255).optional().nullable(),
  planningDescription: z.string().optional().nullable(),
  ctaButton1: z.string().max(100).optional().nullable(),

  ecosystemSubheading: z.string().max(255).optional().nullable(),
  ecosystemHeading: z.string().max(255).optional().nullable(),
  ecosystemDescription: z.string().optional().nullable(),

  support1Title: z.string().max(255).optional().nullable(),
  support1Description: z.string().optional().nullable(),
  support1Icon: z.string().max(100).optional().nullable(),
  support2Title: z.string().max(255).optional().nullable(),
  support2Description: z.string().optional().nullable(),
  support2Icon: z.string().max(100).optional().nullable(),
  support3Title: z.string().max(255).optional().nullable(),
  support3Description: z.string().optional().nullable(),
  support3Icon: z.string().max(100).optional().nullable(),
  support4Title: z.string().max(255).optional().nullable(),
  support4Description: z.string().optional().nullable(),
  support4Icon: z.string().max(100).optional().nullable(),

  benefitsSubheading: z.string().max(255).optional().nullable(),
  benefitsDescription: z.string().optional().nullable(),

  benefit1Title: z.string().max(255).optional().nullable(),
  benefit1Description: z.string().optional().nullable(),
  benefit1Icon: z.string().max(100).optional().nullable(),
  benefit2Title: z.string().max(255).optional().nullable(),
  benefit2Description: z.string().optional().nullable(),
  benefit2Icon: z.string().max(100).optional().nullable(),
  benefit3Title: z.string().max(255).optional().nullable(),
  benefit3Description: z.string().optional().nullable(),
  benefit3Icon: z.string().max(100).optional().nullable(),

  nextStepsSubheading: z.string().max(255).optional().nullable(),
  nextStepsDescription: z.string().optional().nullable(),
  ctaButton2: z.string().max(100).optional().nullable(),

  galleryImages: z.array(z.any()).optional().nullable(),

  // Generic Multi-Franchise CMS Extensions
  brandGroup: z.string().max(255).optional().nullable(),
  brandGroupLogo: z.string().max(1000).optional().nullable(),
  brandGroupIntro: z.string().optional().nullable(),
  verticalLabel: z.string().max(150).optional().nullable(),
  isComingSoon: z.boolean().optional(),
  lockCurrencyInr: z.boolean().optional(),
  cardLocations: z.string().max(500).optional().nullable(),
  cardInvestmentLabel: z.string().max(150).optional().nullable(),
  cardReturnSummary: z.string().max(500).optional().nullable(),
  cardRoiLabel: z.string().max(150).optional().nullable(),
  cardBullets: z.array(z.string().max(300)).optional().nullable(),

  attractionHooks: z
    .array(
      z.object({
        id: z.string().optional(),
        title: z.string().max(200),
        highlight: z.string().max(120).optional().nullable(),
      }),
    )
    .optional()
    .nullable(),

  operatingModels: z
    .object({
      heading: z.string().max(255).optional().nullable(),
      subheading: z.string().max(500).optional().nullable(),
      cards: z
        .array(
          z.object({
            id: z.string().optional(),
            badge: z.string().max(100).optional().nullable(),
            title: z.string().max(150),
            subtitle: z.string().max(255).optional().nullable(),
            points: z.array(z.string().max(350)).default([]),
            body: z.string().max(1000).optional().nullable(),
            tag: z.string().max(60).optional().nullable(),
            tagTone: z.enum(["emerald", "gold"]).optional().nullable(),
            detailsOnRequest: z.boolean().optional().nullable(),
            ctaLabel: z.string().max(80).optional().nullable(),
            ctaInterest: z
              .string()
              .regex(/^[A-Z]{2,10}$/, "Use 2-10 uppercase letters")
              .optional()
              .nullable()
              .or(z.literal("")),
            linkAnchor: z.string().max(80).optional().nullable(),
          }),
        )
        .default([]),
    })
    .optional()
    .nullable(),

  investmentModule: z
    .object({
      layout: z.enum(["flat", "grouped"]).optional().default("flat"),
      heading: z.string().max(255).optional().nullable(),
      accent: z.string().max(160).optional().nullable(),
      subheading: z.string().max(500).optional().nullable(),
      columns: z.array(z.string().max(200)).default([]),
      rows: z.array(z.array(z.string().max(200))).default([]),
      groups: z
        .array(
          z.object({
            label: z.string().max(120),
            rows: z
              .array(
                z.object({
                  tier: z.string().max(80),
                  cells: z.array(z.string().max(200)).default([]),
                }),
              )
              .default([]),
          }),
        )
        .optional()
        .nullable(),
      mergedColumn: z
        .object({
          afterIndex: z.coerce.number().int().min(1),
          top: z.string().max(80),
          bottom: z.string().max(160),
        })
        .optional()
        .nullable(),
      tierKey: z.string().max(400).optional().nullable(),
      footnote: z.string().max(600).optional().nullable(),
      termsHighlights: z
        .array(
          z.object({
            id: z.string().optional(),
            label: z.string().max(150),
            value: z.string().max(150),
          }),
        )
        .optional()
        .nullable(),
      enableEstimator: z.boolean().optional(),
      estimatorConfig: z
        .object({
          minLakhs: z.coerce.number().positive().default(75),
          maxLakhs: z.coerce.number().positive().default(300),
          defaultLakhs: z.coerce.number().positive().default(100),
          stepLakhs: z.coerce.number().positive().default(25),
          monthlyRatePercent: z.coerce.number().nonnegative().default(2),
          annualRatePercent: z.coerce.number().nonnegative().default(24),
        })
        .optional()
        .nullable(),
    })
    .optional()
    .nullable(),

  aboutSection: z
    .object({
      heading: z.string().max(255).optional().nullable(),
      legalEntity: z.string().max(255).optional().nullable(),
      intro: z.string().max(1500).optional().nullable(),
      missionQuote: z.string().max(1000).optional().nullable(),
      bullets: z.array(z.string().max(400)).default([]),
    })
    .optional()
    .nullable(),

  productsServices: z
    .object({
      heading: z.string().max(255).optional().nullable(),
      groups: z
        .array(
          z.object({
            id: z.string().optional(),
            title: z.string().max(150),
            items: z.array(z.string().max(200)).default([]),
          }),
        )
        .default([]),
      productsLine: z.string().max(500).optional().nullable(),
      productBrands: z.array(z.string().max(120)).default([]),
    })
    .optional()
    .nullable(),

  faqs: z
    .array(
      z.object({
        id: z.string().optional(),
        question: z.string().max(500),
        answer: z.string().max(2500),
      }),
    )
    .optional()
    .nullable(),

  contactEmail: z.string().max(255).optional().nullable(),
  contactWhatsapp: z.string().max(50).optional().nullable(),
  contactPhone: z.string().max(50).optional().nullable(),
  contactCtaLabel: z.string().max(120).optional().nullable(),
  heroAccent: z.string().max(160).optional().nullable(),
  faqInitialCount: z.number().int().min(1).max(50).optional().nullable(),
  galleryLabel: z.string().max(120).optional().nullable(),
  statBoxes: z
    .array(
      z.object({
        id: z.string().optional(),
        value: z.string().max(80),
        label: z.string().max(160),
        note: z.string().max(255).optional().nullable(),
        highlight: z.boolean().optional().nullable(),
      }),
    )
    .max(4)
    .optional()
    .nullable(),
});

export type FranchisePageInput = z.infer<typeof FranchisePageSchema>;
