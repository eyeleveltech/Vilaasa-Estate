import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FranchisePageSchema } from "../franchise.schema";
import { CreateInquirySchema } from "../../inquiry/inquiry.schema";

describe("Generic Multi-Franchise CMS & No-OTP Lead Schemas", () => {
  it("accepts full generic FranchisePage CMS payload (table, models, FAQs, contact, toggles)", () => {
    const payload = {
      pageTitle: "Carlton Wellness & Salons Franchise",
      mainHeadline: "Carlton Wellness & Salons",
      subheading: "Invest and relax while specialists operate end-to-end.",
      brandGroup: "Carlton Wellness Group",
      brandGroupLogo: "https://example.com/logo.png",
      brandGroupIntro: "Curated wellness and salon franchise verticals.",
      verticalLabel: "Salon & Wellness",
      isComingSoon: false,
      lockCurrencyInr: true,
      cardLocations: "Tamil Nadu, Telangana, with options for rest of India",
      cardInvestmentLabel: "₹75.00 L+",
      cardReturnSummary:
        "24% minimum payout protection annually or 20% on Gross Operating Revenue — whichever is higher",
      cardRoiLabel: "ROI: 25 Months",
      cardBullets: [
        "FOCO Business Model",
        "Monthly Payouts",
        "End-to-End Management of the Unit",
      ],
      attractionHooks: [
        { id: "h1", title: "High Returns", highlight: "Up to 24% p.a." },
        { id: "h2", title: "Minimum Payout Protection", highlight: "2% Monthly" },
      ],
      operatingModels: {
        heading: "Operating Model",
        subheading: "Factual transition pathway.",
        cards: [
          {
            id: "m1",
            badge: "Years 1–5",
            title: "FOCO Model",
            subtitle: "Franchise Owned, Company Operated",
            points: ["Investor owns the outlet", "Brand operates end-to-end"],
          },
          {
            id: "m2",
            badge: "Post Year 5 (Optional)",
            title: "FOFO Transition",
            subtitle: "Franchise Owned, Franchise Operated",
            points: ["90–95% margin retention", "5–10% royalty"],
          },
        ],
      },
      investmentModule: {
        heading: "Investment Structure",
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
        ],
        footnote: "Condition: Minimum Payout Protection or 20% GOR — whichever is higher.",
        termsHighlights: [
          { id: "t1", label: "Brand Fee", value: "10%" },
          { id: "t2", label: "Refundable Security Deposit", value: "90%" },
        ],
        enableEstimator: true,
        estimatorConfig: {
          minLakhs: 75,
          maxLakhs: 300,
          defaultLakhs: 100,
          stepLakhs: 25,
          monthlyRatePercent: 2,
          annualRatePercent: 24,
        },
      },
      aboutSection: {
        heading: "About Carlton Wellness & Salons",
        legalEntity: "Carlton Wellness Centres and Wellness Salons",
        intro: "Established in the United Kingdom in 1992.",
        bullets: ["GST-compliant operations", "International grooming and wellness standards"],
      },
      productsServices: {
        heading: "Products & Services",
        groups: [
          { id: "g1", title: "Wellness Services", items: ["Massage", "Hammam", "Sauna"] },
          { id: "g2", title: "Salon Services", items: ["Hair Styling", "Facials", "Bridal make-up"] },
        ],
      },
      faqs: [
        { id: "f1", question: "What is FOCO?", answer: "Franchise Owned, Company Operated." },
      ],
      contactEmail: "info@vilaasaestates.com",
      contactWhatsapp: "7550311123",
      contactCtaLabel: "To Know More Details",
      sectionVisibility: {
        "sec-hero": true,
        "sec-operating-models": true,
        "sec-investment-module": true,
        "sec-about-ps": true,
        "sec-contact": true,
        "sec-gallery": true,
        "sec-faqs": true,
        "sec-governance": false,
      },
    };

    const parsed = FranchisePageSchema.safeParse(payload);
    assert.equal(parsed.success, true);
  });

  it("accepts 3-field no-OTP Franchise inquiry when investmentRange is omitted or blank", () => {
    const omitted = CreateInquirySchema.safeParse({
      name: "Arjun Mehta",
      email: "arjun@example.com",
      phone: "+91 9876543210",
      investmentType: "franchise",
      source: "FRANCHISE_DETAIL",
    });
    assert.equal(omitted.success, true);
    if (omitted.success) {
      assert.equal(omitted.data.investmentRange, "Franchise Inquiry");
    }

    const blank = CreateInquirySchema.safeParse({
      name: "Arjun Mehta",
      email: "arjun@example.com",
      phone: "+91 9876543210",
      investmentType: "franchise",
      investmentRange: "   ",
      source: "FRANCHISE_DETAIL",
    });
    assert.equal(blank.success, true);
    if (blank.success) {
      assert.equal(blank.data.investmentRange, "Franchise Inquiry");
    }
  });
});
