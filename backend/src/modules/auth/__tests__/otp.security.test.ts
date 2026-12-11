import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";

// Ensure deterministic test env & safe mock mode (no live Twilio/SMTP/DB calls)
process.env.NODE_ENV = "test";
process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32
    ? process.env.JWT_SECRET
    : "test-jwt-secret-that-is-at-least-32-characters-long";
delete process.env.TWILIO_ACCOUNT_SID;
delete process.env.TWILIO_AUTH_TOKEN;
delete process.env.SMTP_HOST;
delete process.env.SMTP_USER;
delete process.env.SMTP_PASS;

interface StoredOtp {
  id: string;
  email: string | null;
  phone: string | null;
  channel: string;
  otp: string;
  expiresAt: Date;
  verified: boolean;
  attempts: number;
  createdAt: Date;
}

interface StoredUser {
  id: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  name: string;
  role: Role;
}

const otpStore: StoredOtp[] = [];
const userStore: StoredUser[] = [];
let idSeq = 1;

interface MockResponse {
  statusCode: number;
  body: unknown;
  status: (code: number) => MockResponse;
  json: (payload: unknown) => MockResponse;
}

const createMockRes = (): MockResponse => {
  const res: MockResponse = {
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
  };
  return res;
};

const invokeHandler = async (
  handler: (req: Request, res: Response, next: NextFunction) => unknown,
  body: Record<string, unknown>,
): Promise<{ res: MockResponse; error: unknown }> => {
  const req = { body } as Request;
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

describe("SEC-01 OTP channel binding & account takeover regression tests", async () => {
  const { prisma } = await import("../../../config/db");
  const { sendOtp, verifyOtp } = await import("../auth.controller");

  // Clear any Twilio/SMTP credentials loaded by dotenv/config so tests run 100% offline in mock mode
  delete process.env.TWILIO_ACCOUNT_SID;
  delete process.env.TWILIO_AUTH_TOKEN;
  delete process.env.TWILIO_VERIFY_SERVICE_SID;
  delete process.env.TWILIO_SERVICE_SID;
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;

  // Patch Prisma delegates with an in-memory store
  const otpDelegate = prisma.otpRecord as unknown as Record<string, unknown>;
  const userDelegate = prisma.user as unknown as Record<string, unknown>;

  otpDelegate.deleteMany = async ({
    where,
  }: {
    where: {
      verified?: boolean;
      channel?: string;
      phone?: string;
      email?: string;
    };
  }) => {
    let count = 0;
    for (let i = otpStore.length - 1; i >= 0; i--) {
      const r = otpStore[i];
      if (
        (where.verified === undefined || r.verified === where.verified) &&
        (where.channel === undefined || r.channel === where.channel) &&
        (where.phone === undefined || r.phone === where.phone) &&
        (where.email === undefined || r.email === where.email)
      ) {
        otpStore.splice(i, 1);
        count++;
      }
    }
    return { count };
  };

  otpDelegate.create = async ({
    data,
  }: {
    data: Omit<StoredOtp, "id" | "verified" | "attempts" | "createdAt">;
  }) => {
    const created: StoredOtp = {
      id: `otp_${idSeq++}`,
      email: data.email ?? null,
      phone: data.phone ?? null,
      channel: data.channel,
      otp: data.otp,
      expiresAt: data.expiresAt,
      verified: false,
      attempts: 0,
      createdAt: new Date(),
    };
    otpStore.push(created);
    return created;
  };

  otpDelegate.findFirst = async ({
    where,
  }: {
    where: {
      verified?: boolean;
      channel?: string;
      phone?: string;
      email?: string;
    };
  }) => {
    const matches = otpStore.filter(
      (r) =>
        (where.verified === undefined || r.verified === where.verified) &&
        (where.channel === undefined || r.channel === where.channel) &&
        (where.phone === undefined || r.phone === where.phone) &&
        (where.email === undefined || r.email === where.email),
    );
    return matches.length > 0 ? matches[matches.length - 1] : null;
  };

  otpDelegate.update = async ({
    where,
    data,
  }: {
    where: { id: string };
    data: { verified?: boolean; attempts?: { increment: number } };
  }) => {
    const rec = otpStore.find((r) => r.id === where.id);
    if (!rec) throw new Error("OTP record not found");
    if (data.verified !== undefined) rec.verified = data.verified;
    if (data.attempts?.increment) rec.attempts += data.attempts.increment;
    return rec;
  };

  userDelegate.findUnique = async ({ where }: { where: { email: string } }) => {
    return userStore.find((u) => u.email === where.email) ?? null;
  };

  userDelegate.create = async ({
    data,
  }: {
    data: Omit<StoredUser, "id">;
  }) => {
    const created: StoredUser = {
      id: `user_${idSeq++}`,
      email: data.email,
      phone: data.phone ?? null,
      passwordHash: data.passwordHash,
      name: data.name,
      role: data.role,
    };
    userStore.push(created);
    return created;
  };

  beforeEach(() => {
    otpStore.length = 0;
    userStore.length = 0;
    // Seed an existing victim Channel Partner account and a Super Admin account
    userStore.push(
      {
        id: "victim_partner_1",
        email: "victim.partner@vilaasa.com",
        phone: "+919999999999",
        passwordHash: "hashed",
        name: "Victim Partner",
        role: Role.CHANNEL_PARTNER,
      },
      {
        id: "super_admin_1",
        email: "admin@vilaasa.com",
        phone: "+918888888888",
        passwordHash: "hashed",
        name: "Super Admin",
        role: Role.SUPER_ADMIN,
      },
    );
  });

  it("blocks SEC-01 account takeover: SMS OTP to attacker phone + victim email cannot sign into victim account", async () => {
    // 1. Attacker requests SMS OTP to their own phone while supplying victim's email
    const sendResult = await invokeHandler(sendOtp, {
      channel: "SMS",
      phone: "9876543210",
      phoneCode: "+91",
      email: "victim.partner@vilaasa.com",
    });

    assert.equal(sendResult.error, null);
    assert.equal(sendResult.res.statusCode, 200);
    assert.equal(otpStore.length, 1);

    // OTP record must NOT store the unverified victim email
    const stored = otpStore[0];
    assert.equal(stored.channel, "SMS");
    assert.equal(stored.phone, "+919876543210");
    assert.equal(stored.email, null);

    // 2. Attacker verifies SMS OTP while again supplying victim's email
    const verifyResult = await invokeHandler(verifyOtp, {
      channel: "SMS",
      phone: "9876543210",
      phoneCode: "+91",
      email: "victim.partner@vilaasa.com",
      otp: stored.otp,
    });

    assert.equal(verifyResult.error, null);
    assert.equal(verifyResult.res.statusCode, 200);

    const payload = verifyResult.res.body as {
      success: boolean;
      data: {
        verified: boolean;
        email: string;
        phone: string;
        channel: string;
        token: string;
        user: { id: string; email: string; role: Role };
      };
    };

    assert.equal(payload.success, true);
    assert.equal(payload.data.verified, true);
    assert.notEqual(payload.data.user.id, "victim_partner_1");
    assert.notEqual(payload.data.user.email, "victim.partner@vilaasa.com");
    assert.notEqual(payload.data.user.role, Role.CHANNEL_PARTNER);
    assert.equal(payload.data.user.email, "vip-919876543210@vilaasa.internal");
    assert.equal(payload.data.user.role, Role.VAULT_CLIENT);

    // Confirm the signed JWT itself is bound only to the phone-derived VAULT_CLIENT account
    const decoded = jwt.verify(
      payload.data.token,
      process.env.JWT_SECRET!,
    ) as { userId: string; email: string; role: string };
    assert.equal(decoded.email, "vip-919876543210@vilaasa.internal");
    assert.equal(decoded.role, Role.VAULT_CLIENT);
    assert.notEqual(decoded.userId, "victim_partner_1");
  });

  it("completes the inquiry form EMAIL OTP flow while ignoring unverified phone", async () => {
    const sendResult = await invokeHandler(sendOtp, {
      channel: "EMAIL",
      email: "buyer@example.com",
      phone: "9876543210",
      phoneCode: "+91",
    });

    assert.equal(sendResult.error, null);
    assert.equal(sendResult.res.statusCode, 200);
    assert.equal(otpStore.length, 1);

    const stored = otpStore[0];
    assert.equal(stored.channel, "EMAIL");
    assert.equal(stored.email, "buyer@example.com");
    assert.equal(stored.phone, null);

    const verifyResult = await invokeHandler(verifyOtp, {
      channel: "EMAIL",
      email: "buyer@example.com",
      phone: "9876543210",
      phoneCode: "+91",
      otp: stored.otp,
    });

    assert.equal(verifyResult.error, null);
    assert.equal(verifyResult.res.statusCode, 200);

    const payload = verifyResult.res.body as {
      success: boolean;
      data: {
        verified: boolean;
        email: string;
        phone: string | null;
        channel: string;
        user: { email: string; role: Role };
      };
    };

    assert.equal(payload.success, true);
    assert.equal(payload.data.verified, true);
    assert.equal(payload.data.channel, "EMAIL");
    assert.equal(payload.data.email, "buyer@example.com");
    assert.equal(payload.data.phone, null);
    assert.equal(payload.data.user.email, "buyer@example.com");
  });

  it("prevents cross-channel OTP verification (SMS OTP cannot be verified via EMAIL channel)", async () => {
    await invokeHandler(sendOtp, {
      channel: "SMS",
      phone: "9876543210",
      phoneCode: "+91",
      email: "victim.partner@vilaasa.com",
    });

    const stored = otpStore[0];

    const verifyResult = await invokeHandler(verifyOtp, {
      channel: "EMAIL",
      email: "victim.partner@vilaasa.com",
      phone: "9876543210",
      phoneCode: "+91",
      otp: stored.otp,
    });

    assert.ok(verifyResult.error, "Expected error when verifying SMS OTP over EMAIL channel");
    assert.equal(
      (verifyResult.error as { statusCode?: number }).statusCode,
      400,
    );
  });

  it("still blocks SUPER_ADMIN from authenticating via EMAIL OTP", async () => {
    await invokeHandler(sendOtp, {
      channel: "EMAIL",
      email: "admin@vilaasa.com",
    });

    const stored = otpStore[0];

    const verifyResult = await invokeHandler(verifyOtp, {
      channel: "EMAIL",
      email: "admin@vilaasa.com",
      otp: stored.otp,
    });

    assert.ok(verifyResult.error, "Expected 403 for SUPER_ADMIN OTP login");
    assert.equal(
      (verifyResult.error as { statusCode?: number }).statusCode,
      403,
    );
  });
});
