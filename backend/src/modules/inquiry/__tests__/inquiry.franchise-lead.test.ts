import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response, NextFunction } from "express";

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

const flush = () => new Promise<void>((r) => setImmediate(r));

describe("Franchise lead attribution + admin alert", async () => {
  const { prisma } = await import("../../../config/db");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const emailService = require("../../../services/email.service");
  const { createInquiry } = await import("../inquiry.controller");
  const { CreateInquirySchema } = await import("../inquiry.schema");

  const inquiryDelegate = prisma.inquiry as unknown as Record<string, unknown>;
  const propertyDelegate = prisma.property as unknown as Record<string, unknown>;

  const state: { created: Record<string, unknown> | null } = { created: null };
  const getCreated = () => state.created;
  inquiryDelegate.create = async ({ data }: { data: Record<string, unknown> }) => {
    state.created = data;
    return {
      id: "inq-1",
      ...data,
      createdAt: new Date("2026-12-15T10:00:00Z"),
      property: { id: "p1", name: "Carlton Wellness & Salons", slug: "carlton" },
      timeline: [],
    };
  };
  propertyDelegate.findFirst = async () => ({
    id: "p1",
    name: "Carlton Wellness & Salons",
  });

  const adminCalls: Array<Record<string, unknown>> = [];
  const mutableEmail = emailService.franchiseLeadMailer as Record<string, unknown>;
  mutableEmail.send = async (
    lead: Record<string, unknown>,
  ) => {
    adminCalls.push(lead);
    return { success: true };
  };

  const baseBody = {
    name: "Test Investor",
    email: "investor@example.com",
    phone: "9876543210",
    investmentType: "franchise",
    investmentRange: "Franchise \u2013 FOFO",
    propertyId: "carlton",
    source: "FRANCHISE_DETAIL",
    franchiseModel: "FOFO",
    ctaSource: "hero",
  };

  it("saves franchiseModel + ctaSource and triggers the admin email", async () => {
    adminCalls.length = 0;
    state.created = null;
    const body = CreateInquirySchema.parse(baseBody);
    const { res, error } = await invoke(createInquiry, { body, user: undefined });
    await flush();

    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
    assert.equal(getCreated()?.franchiseModel, "FOFO");
    assert.equal(getCreated()?.ctaSource, "hero");
    assert.equal(adminCalls.length, 1);
    assert.equal(adminCalls[0].franchiseName, "Carlton Wellness & Salons");
    assert.equal(adminCalls[0].model, "FOFO");
    assert.equal(adminCalls[0].source, "hero");
    assert.equal(adminCalls[0].email, "investor@example.com");
  });

  it("does not block the response when the admin email fails", async () => {
    adminCalls.length = 0;
    mutableEmail.send = async () => {
      throw new Error("smtp down");
    };
    const body = CreateInquirySchema.parse(baseBody);
    const { res, error } = await invoke(createInquiry, { body, user: undefined });
    await flush();
    assert.equal(error, null);
    assert.equal(res.statusCode, 201);
  });

  it("does not send an admin alert for non-franchise inquiries", async () => {
    adminCalls.length = 0;
    mutableEmail.send = async (
      lead: Record<string, unknown>,
    ) => {
      adminCalls.push(lead);
      return { success: true };
    };
    const body = CreateInquirySchema.parse({
      ...baseBody,
      investmentType: "real-estate",
      franchiseModel: undefined,
      ctaSource: undefined,
    });
    await invoke(createInquiry, { body, user: undefined });
    await flush();
    assert.equal(adminCalls.length, 0);
  });

  it("accepts any 2-10 uppercase letter model code and rejects invalid values", () => {
    assert.equal(
      CreateInquirySchema.safeParse({ ...baseBody, franchiseModel: "COCO" }).success,
      true,
    );
    assert.equal(
      CreateInquirySchema.safeParse({ ...baseBody, franchiseModel: "MASTER" }).success,
      true,
    );
    assert.equal(
      CreateInquirySchema.safeParse({ ...baseBody, franchiseModel: "A" }).success,
      false,
    );
    assert.equal(
      CreateInquirySchema.safeParse({ ...baseBody, franchiseModel: "foco" }).success,
      false,
    );
    assert.equal(
      CreateInquirySchema.safeParse({ ...baseBody, franchiseModel: "ABCDEFGHIJK" }).success,
      false,
    );
    assert.equal(
      CreateInquirySchema.safeParse({ ...baseBody, ctaSource: "popup" }).success,
      false,
    );
  });
});
