import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response, NextFunction } from "express";
import { FranchisePageSchema } from "../franchise.schema";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32
    ? process.env.JWT_SECRET
    : "test-jwt-secret-that-is-at-least-32-characters-long";

interface MockResponse {
  statusCode: number;
  body: unknown;
  status: (code: number) => MockResponse;
  json: (payload: unknown) => MockResponse;
}

const createMockRes = (): MockResponse => ({
  statusCode: 200,
  body: null,
  status(code: number) {
    this.statusCode = code;
    return this;
  },
  json(payload: unknown) {
    this.body = payload;
    return this;
  },
});

const invoke = async (
  handler: (req: Request, res: Response, next: NextFunction) => unknown,
  req: Partial<Request>,
): Promise<{ res: MockResponse; error: unknown }> => {
  const res = createMockRes();
  let error: unknown = null;
  await new Promise<void>((resolve) => {
    const next: NextFunction = (err?: unknown) => {
      error = err ?? null;
      resolve();
    };
    const originalJson = res.json.bind(res);
    res.json = (payload: unknown) => {
      originalJson(payload);
      resolve();
      return res;
    };
    void Promise.resolve(handler(req as Request, res as unknown as Response, next));
  });
  return { res, error };
};

describe("Generic multi-franchise CMS (two distinct franchises, groups, model codes & table shapes)", async () => {
  const { prisma } = await import("../../../config/db");
  const { upsertFranchisePage, getFranchisePage } = await import(
    "../franchise.controller"
  );

  const propertyDelegate = prisma.property as unknown as Record<string, unknown>;
  const pageDelegate = prisma.franchisePage as unknown as Record<string, unknown>;

  const properties = new Map<string, { id: string; slug: string; name: string }>([
    ["p-coffee", { id: "p-coffee", slug: "roast-house", name: "Roast House Cafe" }],
    ["p-fitness", { id: "p-fitness", slug: "apex-athletics", name: "Apex Athletics" }],
  ]);
  const pages = new Map<string, Record<string, unknown>>();

  propertyDelegate.findFirst = async ({
    where,
  }: {
    where: { OR?: Array<{ id?: string; slug?: string }> };
  }) => {
    const clauses = where.OR || [];
    for (const prop of properties.values()) {
      for (const c of clauses) {
        if ((c.id && prop.id === c.id) || (c.slug && prop.slug === c.slug)) {
          return prop;
        }
      }
    }
    return null;
  };

  pageDelegate.upsert = async ({
    where,
    create,
    update,
  }: {
    where: { propertyId: string };
    create: Record<string, unknown>;
    update: Record<string, unknown>;
  }) => {
    const existing = pages.get(where.propertyId);
    const saved = existing ? { ...existing, ...update } : { ...create };
    pages.set(where.propertyId, saved);
    return saved;
  };

  pageDelegate.findUnique = async ({
    where,
  }: {
    where: { propertyId: string };
  }) => {
    return pages.get(where.propertyId) ?? null;
  };

  it("saves and reads back two completely different franchises with different groups, model codes, and table shapes", async () => {
    const coffeePayload = FranchisePageSchema.parse({
      pageTitle: "Roast House Cafe",
      mainHeadline: "Roast House Cafe",
      heroAccent: "Brewed for scale.",
      brandGroup: "Artisan Hospitality Group",
      brandGroupIntro: "Specialty coffee and bakery formats.",
      galleryLabel: "CAFE INTERIORS",
      faqInitialCount: 3,
      statBoxes: [
        { value: "18%", label: "Target annual return", highlight: true },
        { value: "20", label: "Months payback" },
      ],
      operatingModels: {
        heading: "Operating models",
        cards: [
          {
            title: "COCO",
            tag: "Available",
            tagTone: "emerald",
            points: ["Full turnkey setup"],
            linkAnchor: "investment",
          },
          {
            title: "MASTER",
            tag: "Details on request",
            tagTone: "gold",
            detailsOnRequest: true,
            ctaLabel: "Request Master terms",
            ctaInterest: "MASTER",
          },
        ],
      },
      investmentModule: {
        layout: "grouped",
        heading: "Investment structure",
        accent: "COCO",
        columns: ["Format", "Tier", "Min", "Max", "Area"],
        groups: [
          {
            label: "Kiosk",
            rows: [
              { tier: "Metro", cells: ["₹35 L", "₹45 L", "300 sq ft"] },
              { tier: "City", cells: ["₹25 L", "₹35 L", "250 sq ft"] },
            ],
          },
        ],
        mergedColumn: { afterIndex: 3, top: "or", bottom: "subject to site" },
      },
    });

    const fitnessPayload = FranchisePageSchema.parse({
      pageTitle: "Apex Athletics",
      mainHeadline: "Apex Athletics",
      brandGroup: "Peak Performance Collective",
      brandGroupIntro: "High-retention training clubs.",
      operatingModels: {
        heading: "Partnership formats",
        cards: [
          {
            title: "COFO",
            tag: "Open",
            tagTone: "emerald",
            points: ["Brand-supplied equipment"],
            ctaInterest: "COFO",
          },
        ],
      },
      investmentModule: {
        layout: "flat",
        heading: "Club investment",
        columns: ["Club Size", "Investment", "Area"],
        rows: [
          ["Compact", "₹80 L", "2,500 sq ft"],
          ["Flagship", "₹1.8 Cr", "6,000 sq ft"],
        ],
      },
    });

    const save1 = await invoke(upsertFranchisePage, {
      params: { propertyId: "roast-house" },
      body: coffeePayload,
    });
    const save2 = await invoke(upsertFranchisePage, {
      params: { propertyId: "apex-athletics" },
      body: fitnessPayload,
    });
    assert.equal(save1.error, null);
    assert.equal(save1.res.statusCode, 200);
    assert.equal(save2.error, null);
    assert.equal(save2.res.statusCode, 200);

    const read1 = await invoke(getFranchisePage, {
      params: { propertyId: "roast-house" },
    });
    const read2 = await invoke(getFranchisePage, {
      params: { propertyId: "apex-athletics" },
    });

    const data1 = (read1.res.body as { data: Record<string, unknown> }).data;
    const data2 = (read2.res.body as { data: Record<string, unknown> }).data;

    assert.equal(data1.brandGroup, "Artisan Hospitality Group");
    assert.equal(data2.brandGroup, "Peak Performance Collective");
    assert.equal(
      (data1.investmentModule as { layout: string }).layout,
      "grouped",
    );
    assert.equal(
      (data2.investmentModule as { layout: string }).layout,
      "flat",
    );
    assert.equal(
      (data1.operatingModels as { cards: Array<{ ctaInterest?: string }> }).cards[1]
        .ctaInterest,
      "MASTER",
    );
    assert.equal(
      (data2.operatingModels as { cards: Array<{ ctaInterest?: string }> }).cards[0]
        .ctaInterest,
      "COFO",
    );
  });
});
