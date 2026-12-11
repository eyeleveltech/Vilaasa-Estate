import { Request, Response } from "express";
import { randomInt, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { Role } from "@prisma/client";
import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import { RegisterInput, LoginInput } from "./auth.schema";
import { sendVaultOnboardingEmail } from "../../services/email.service";

const generateToken = (userId: string, email: string, role: string): string => {
  const expiresIn = env.JWT_EXPIRES_IN as SignOptions["expiresIn"];
  return jwt.sign({ userId, email, role }, env.JWT_SECRET, { expiresIn });
};

/**
 * @desc    Create a user account with an explicit role
 * @route   POST /api/v1/auth/register
 * @access  Protected (Super Admin)
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name, phone, phoneCode, role, licenseNumber } =
    req.body as RegisterInput;

  // Defence in depth. The route already requires a SUPER_ADMIN, but `role`
  // comes straight from the request body: if that middleware were ever
  // removed, this endpoint would hand out SUPER_ADMIN to anonymous callers.
  // Re-checking here means the privilege boundary survives a routing mistake.
  if (req.user?.role !== Role.SUPER_ADMIN) {
    throw ApiError.forbidden(
      "Only a super admin may create accounts. Channel partners apply via " +
        "POST /api/v1/channel-partners/register.",
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw ApiError.badRequest("An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      phone,
      phoneCode,
      role,
      licenseNumber,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      phoneCode: true,
      role: true,
      avatar: true,
      licenseNumber: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const token = generateToken(user.id, user.email, user.role);

  if (role === "VAULT_CLIENT") {
    void sendVaultOnboardingEmail({
      name: user.name,
      email: user.email,
      password,
    }).catch((err) => {
      console.error("❌ Failed to send Vault onboarding email:", err);
    });
  }

  return res.status(201).json(
    ApiResponse.created(
      { user, token },
      "User account registered successfully",
    ),
  );
});

/**
 * @desc    Authenticate user and get JWT token
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as LoginInput;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (!user.isActive) {
    throw ApiError.forbidden("Your account is deactivated. Contact admin.");
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const token = generateToken(user.id, user.email, user.role);

  const userProfile = {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    phoneCode: user.phoneCode,
    role: user.role,
    avatar: user.avatar,
    licenseNumber: user.licenseNumber,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  return res.status(200).json(
    ApiResponse.ok(
      { user: userProfile, token },
      "Logged in successfully",
    ),
  );
});

/**
 * @desc    Get currently logged in user profile
 * @route   GET /api/v1/auth/me
 * @access  Protected (Requires Bearer token)
 */
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized("Authentication required");
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      phoneCode: true,
      role: true,
      avatar: true,
      licenseNumber: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      assignedProperties: {
        select: {
          id: true,
          slug: true,
          name: true,
          price: true,
          status: true,
        },
      },
    },
  });

  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return res.status(200).json(
    ApiResponse.ok(user, "User profile retrieved successfully"),
  );
});

/**
 * @desc    Send 6-digit OTP code to email for authentication / login / Vault access
 * @route   POST /api/v1/auth/otp/send
 * @access  Public
 */
export const sendOtp = asyncHandler(async (req: Request, res: Response) => {
  const { email, phone, phoneCode = "+91", channel = "SMS", propertyName } = req.body;
  const { normalizePhoneNumber, sendOtpSms } = await import(
    "../../services/sms.service"
  );
  const { sendOtpEmail } = await import("../../services/email.service");

  // Generate 6-digit numeric OTP using cryptographically secure PRNG
  const otp = randomInt(100000, 1000000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

  // SEC-01 Fix: Bind each OTP strictly to the single identifier the code is delivered to.
  // Never store an unverified email on an SMS OTP record (or vice versa).
  if (channel === "SMS") {
    if (!phone) {
      throw ApiError.badRequest("Valid phone number is required for SMS OTP dispatch");
    }

    const rawPhone = phone.trim().startsWith("+")
      ? phone.trim()
      : `${phoneCode} ${phone.trim()}`;
    const normalizedPhone = normalizePhoneNumber(rawPhone, phoneCode);

    await prisma.otpRecord.deleteMany({
      where: {
        verified: false,
        channel: "SMS",
        phone: normalizedPhone,
      },
    });

    await prisma.otpRecord.create({
      data: {
        email: null,
        phone: normalizedPhone,
        channel: "SMS",
        otp,
        expiresAt,
      },
    });

    const smsResult = await sendOtpSms(normalizedPhone, otp, propertyName);
    return res.status(200).json(
      ApiResponse.ok(
        {
          channel: "SMS",
          destination: normalizedPhone,
          expiresAt,
          mock: smsResult.messageId?.startsWith("mock-sms-") || false,
        },
        `One-time password sent successfully via SMS to ${normalizedPhone}`,
      ),
    );
  }

  if (channel === "EMAIL") {
    const normalizedEmail = email ? email.toLowerCase().trim() : null;
    if (!normalizedEmail) {
      throw ApiError.badRequest("Valid email address is required for Email OTP dispatch");
    }

    await prisma.otpRecord.deleteMany({
      where: {
        verified: false,
        channel: "EMAIL",
        email: normalizedEmail,
      },
    });

    await prisma.otpRecord.create({
      data: {
        email: normalizedEmail,
        phone: null,
        channel: "EMAIL",
        otp,
        expiresAt,
      },
    });

    await sendOtpEmail(normalizedEmail, otp);
    return res.status(200).json(
      ApiResponse.ok(
        {
          channel: "EMAIL",
          destination: normalizedEmail,
          expiresAt,
        },
        `One-time password sent successfully to ${normalizedEmail}`,
      ),
    );
  }

  throw ApiError.badRequest("Unsupported OTP channel. Must be SMS or EMAIL.");
});

/**
 * @desc    Verify 6-digit OTP code and authenticate user
 * @route   POST /api/v1/auth/otp/verify
 * @access  Public
 */
export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const { email, phone, phoneCode = "+91", otp, channel = "SMS" } = req.body;
  const { normalizePhoneNumber, checkOtpWithTwilioVerify } = await import(
    "../../services/sms.service"
  );

  // SEC-01 Fix: Look up and authenticate strictly by the verified delivery channel.
  // Any non-channel identifier supplied in the request body is ignored.
  let normalizedPhone: string | null = null;
  let normalizedEmail: string | null = null;
  let lookupWhere:
    | { verified: false; channel: "SMS"; phone: string }
    | { verified: false; channel: "EMAIL"; email: string };

  if (channel === "SMS") {
    if (!phone) {
      throw ApiError.badRequest("Phone is required to verify SMS OTP.");
    }
    const rawPhone = phone.trim().startsWith("+")
      ? phone.trim()
      : `${phoneCode} ${phone.trim()}`;
    normalizedPhone = normalizePhoneNumber(rawPhone, phoneCode);
    lookupWhere = {
      verified: false,
      channel: "SMS",
      phone: normalizedPhone,
    };
  } else if (channel === "EMAIL") {
    normalizedEmail = email ? email.toLowerCase().trim() : null;
    if (!normalizedEmail) {
      throw ApiError.badRequest("Email is required to verify Email OTP.");
    }
    lookupWhere = {
      verified: false,
      channel: "EMAIL",
      email: normalizedEmail,
    };
  } else {
    throw ApiError.badRequest("Unsupported OTP channel. Must be SMS or EMAIL.");
  }

  const record = await prisma.otpRecord.findFirst({
    where: lookupWhere,
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    throw ApiError.badRequest(
      "No active OTP found for this contact. Please request a new code.",
    );
  }

  if (new Date() > record.expiresAt) {
    throw ApiError.badRequest(
      "OTP has expired. Please request a new security code.",
    );
  }

  if (record.attempts >= 5) {
    throw ApiError.forbidden(
      "Maximum OTP verification attempts exceeded. Request a new code.",
    );
  }

  // Verify OTP: Check local database code or Twilio Verify service (SMS only)
  let isVerified = false;
  if (record.otp === otp) {
    isVerified = true;
  } else if (channel === "SMS" && normalizedPhone) {
    const twilioVerifyResult = await checkOtpWithTwilioVerify(normalizedPhone, otp);
    if (twilioVerifyResult === true) {
      isVerified = true;
    }
  }

  if (!isVerified) {
    await prisma.otpRecord.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    throw ApiError.badRequest("Invalid OTP code. Please check and try again.");
  }

  // Mark OTP as verified
  await prisma.otpRecord.update({
    where: { id: record.id },
    data: { verified: true },
  });

  // SEC-01 Fix: Resolve user identity strictly from the verified channel's identifier.
  // An SMS OTP must NEVER resolve or sign into a user chosen by req.body.email.
  const verifiedPhone = channel === "SMS" ? (record.phone || normalizedPhone) : null;
  const targetEmail =
    channel === "EMAIL"
      ? (record.email || normalizedEmail)!
      : `vip-${(verifiedPhone || "user").replace(/\D/g, "")}@vilaasa.internal`;

  // Check if existing user or auto-provision client user record
  let user = await prisma.user.findUnique({
    where: { email: targetEmail },
  });

  // VULN-2 Fix: Prevent administrator privilege escalation / password bypass via OTP
  if (user && user.role === Role.SUPER_ADMIN) {
    throw ApiError.forbidden(
      "Administrator accounts cannot authenticate via OTP. Please sign in with your credentials at /admin/login.",
    );
  }

  if (!user) {
    const dummyPasswordHash = await bcrypt.hash(
      `OtpClient@${Date.now()}_${randomBytes(16).toString("hex")}`,
      10,
    );
    const defaultName = targetEmail
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (c: string) => c.toUpperCase());

    user = await prisma.user.create({
      data: {
        email: targetEmail,
        phone: verifiedPhone,
        passwordHash: dummyPasswordHash,
        name: defaultName,
        role: Role.VAULT_CLIENT,
      },
    });
  }

  const token = generateToken(user.id, user.email, user.role);

  return res.status(200).json(
    ApiResponse.ok(
      {
        verified: true,
        email: targetEmail,
        phone: verifiedPhone,
        channel: record.channel,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      "OTP verified successfully",
    ),
  );
});
