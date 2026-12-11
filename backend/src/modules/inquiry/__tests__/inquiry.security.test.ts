import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";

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

const invokeHandler = async (
  handler: (req: Request, res: Response, next: NextFunction) => unknown,
  reqOverrides: Partial<Request>,
): Promise<{ res: MockResponse; error: unknown }> => {
  const req = reqOverrides as Request;
  const res = createMockRes();
  let capturedError: unknown = null;

  await new Promise<void>((resolve) => {
    const next: NextFunction = (err?: unknown) => {
      capturedError = err ?? null;
      resolve();
    };
    const originalJson = res.json.bind(res);
    res.json = (payload: unknown) => {
      originalJson(payload);
      resolve();
      return res;
    };
    void Promise.resolve(handler(req, res as unknown as Response, next));
  });

  return { res, error: capturedError };
};

describe("SEC-03 Inquiry timeline ownership check (DEV-004)", async () => {
  const { prisma } = await import("../../../config/db");
  const { getInquiryTimeline } = await import("../inquiry.controller");

  const inquiryDelegate = prisma.inquiry as unknown as Record<string, unknown>;
  const timelineDelegate = prisma.inquiryTimeline as unknown as Record<string, unknown>;

  const inquiries: Array<{ id: string; assignedAgentId: string | null }> = [];
  const timelines: Array<{ id: string; inquiryId: string; note: string }> = [];

  inquiryDelegate.findUnique = async ({ where }: { where: { id: string } }) => {
    return inquiries.find((i) => i.id === where.id) ?? null;
  };

  timelineDelegate.findMany = async ({
    where,
  }: {
    where: { inquiryId: string };
  }) => {
    return timelines.filter((t) => t.inquiryId === where.inquiryId);
  };

  beforeEach(() => {
    inquiries.length = 0;
    timelines.length = 0;

    inquiries.push(
      { id: "inq_partner_a", assignedAgentId: "partner_a" },
      { id: "inq_partner_b", assignedAgentId: "partner_b" },
      { id: "inq_unassigned", assignedAgentId: null },
    );

    timelines.push(
      { id: "tl_1", inquiryId: "inq_partner_a", note: "Partner A confidential negotiation" },
      { id: "tl_2", inquiryId: "inq_partner_b", note: "Partner B confidential negotiation" },
      { id: "tl_3", inquiryId: "inq_unassigned", note: "Direct VIP inquiry note" },
    );
  });

  it("allows Partner A to read the timeline of their own assigned inquiry", async () => {
    const result = await invokeHandler(getInquiryTimeline, {
      params: { id: "inq_partner_a" },
      user: {
        id: "partner_a",
        email: "a@partner.com",
        name: "Partner A",
        role: Role.CHANNEL_PARTNER,
      },
    });

    assert.equal(result.error, null);
    assert.equal(result.res.statusCode, 200);
    const body = result.res.body as {
      success: boolean;
      data: Array<{ id: string; note: string }>;
    };
    assert.equal(body.success, true);
    assert.equal(body.data.length, 1);
    assert.equal(body.data[0].id, "tl_1");
  });

  it("returns 403 when Partner B tries to read Partner A's inquiry timeline", async () => {
    const result = await invokeHandler(getInquiryTimeline, {
      params: { id: "inq_partner_a" },
      user: {
        id: "partner_b",
        email: "b@partner.com",
        name: "Partner B",
        role: Role.CHANNEL_PARTNER,
      },
    });

    assert.ok(result.error, "Expected 403 forbidden error");
    assert.equal((result.error as { statusCode?: number }).statusCode, 403);
  });

  it("returns 403 when a Channel Partner tries to read an unassigned inquiry timeline", async () => {
    const result = await invokeHandler(getInquiryTimeline, {
      params: { id: "inq_unassigned" },
      user: {
        id: "partner_a",
        email: "a@partner.com",
        name: "Partner A",
        role: Role.CHANNEL_PARTNER,
      },
    });

    assert.ok(result.error, "Expected 403 forbidden error");
    assert.equal((result.error as { statusCode?: number }).statusCode, 403);
  });

  it("allows SUPER_ADMIN to read any inquiry timeline", async () => {
    const result = await invokeHandler(getInquiryTimeline, {
      params: { id: "inq_partner_b" },
      user: {
        id: "super_admin",
        email: "admin@vilaasa.com",
        name: "Admin",
        role: Role.SUPER_ADMIN,
      },
    });

    assert.equal(result.error, null);
    assert.equal(result.res.statusCode, 200);
    const body = result.res.body as { success: boolean; data: Array<{ id: string }> };
    assert.equal(body.data.length, 1);
    assert.equal(body.data[0].id, "tl_2");
  });

  it("returns 404 when the inquiry does not exist", async () => {
    const result = await invokeHandler(getInquiryTimeline, {
      params: { id: "non_existent_id" },
      user: {
        id: "partner_a",
        email: "a@partner.com",
        name: "Partner A",
        role: Role.CHANNEL_PARTNER,
      },
    });

    assert.ok(result.error, "Expected 404 not found error");
    assert.equal((result.error as { statusCode?: number }).statusCode, 404);
  });
});

describe("SEC-08 Floating counter & timeline promise handling (DEV-006)", async () => {
  const { prisma } = await import("../../../config/db");
  const { trackPropertyView } = await import("../inquiry.controller");
  const { getPropertyBySlug } = await import("../../property/property.controller");

  it("catches and logs rejected background writes in trackPropertyView without unhandled rejection", async () => {
    const propertyDelegate = prisma.property as unknown as Record<string, unknown>;
    const inquiryDelegate = prisma.inquiry as unknown as Record<string, unknown>;
    const timelineDelegate = prisma.inquiryTimeline as unknown as Record<string, unknown>;

    propertyDelegate.findFirst = async () => ({
      id: "prop_1",
      name: "The Aurum",
    });
    propertyDelegate.update = async () => {
      throw new Error("Simulated transient DB failure on property views");
    };
    inquiryDelegate.findFirst = async () => ({
      id: "inq_1",
      status: "NEW",
    });
    timelineDelegate.create = async () => {
      throw new Error("Simulated transient DB failure on inquiry timeline");
    };

    const unhandled: unknown[] = [];
    const logged: unknown[][] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    const originalError = console.error;

    process.on("unhandledRejection", onUnhandled);
    console.error = (...args: unknown[]) => {
      logged.push(args);
    };

    try {
      const result = await invokeHandler(trackPropertyView, {
        body: { propertyId: "prop_1", email: "vip@example.com" },
      });

      // Allow microtasks / promise catch callbacks to flush
      await new Promise((r) => setTimeout(r, 20));

      assert.equal(result.error, null);
      assert.equal(result.res.statusCode, 200);
      assert.equal(unhandled.length, 0, "No unhandled promise rejections allowed");
      assert.equal(logged.length, 2, "Both background failures should be logged");
    } finally {
      process.off("unhandledRejection", onUnhandled);
      console.error = originalError;
    }
  });

  it("catches and logs rejected view increment in getPropertyBySlug without unhandled rejection", async () => {
    const propertyDelegate = prisma.property as unknown as Record<string, unknown>;

    propertyDelegate.findFirst = async () => ({
      id: "prop_2",
      slug: "the-aurum",
      name: "The Aurum",
      isDeleted: false,
    });
    propertyDelegate.update = async () => {
      throw new Error("Simulated DB timeout on view increment");
    };

    const unhandled: unknown[] = [];
    const logged: unknown[][] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    const originalError = console.error;

    process.on("unhandledRejection", onUnhandled);
    console.error = (...args: unknown[]) => {
      logged.push(args);
    };

    try {
      const result = await invokeHandler(getPropertyBySlug, {
        params: { slug: "the-aurum" },
      });

      await new Promise((r) => setTimeout(r, 20));

      assert.equal(result.error, null);
      assert.equal(result.res.statusCode, 200);
      assert.equal(unhandled.length, 0, "No unhandled promise rejections allowed");
      assert.equal(logged.length, 1, "View increment failure should be logged");
    } finally {
      process.off("unhandledRejection", onUnhandled);
      console.error = originalError;
    }
  });
});
