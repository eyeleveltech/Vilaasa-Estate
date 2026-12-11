import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { errorHandler } from "../errorHandler";

interface MockResponse {
  statusCode: number;
  body: Record<string, unknown> | null;
  status: (code: number) => MockResponse;
  json: (payload: Record<string, unknown>) => MockResponse;
}

const createMockRes = (): MockResponse => ({
  statusCode: 200,
  body: null,
  status(code: number) {
    this.statusCode = code;
    return this;
  },
  json(payload: Record<string, unknown>) {
    this.body = payload;
    return this;
  },
});

const noopNext: NextFunction = () => {};

describe("SEC-09 Generic database error responses (DEV-007)", () => {
  it("hides raw Prisma SQL/schema details from client and logs them server-side for unhandled known errors", () => {
    const sensitiveDetails =
      'Raw query failed. Table "public"."secret_users" column "password_hash" violated constraint';
    const prismaError = new Prisma.PrismaClientKnownRequestError(
      sensitiveDetails,
      {
        code: "P2010",
        clientVersion: "5.22.0",
        meta: { table: "secret_users" },
      },
    );

    const res = createMockRes();
    const logged: unknown[][] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      logged.push(args);
    };

    try {
      errorHandler(
        prismaError,
        {} as Request,
        res as unknown as Response,
        noopNext,
      );
    } finally {
      console.error = originalError;
    }

    assert.equal(res.statusCode, 400);
    assert.ok(res.body);
    assert.equal(res.body.message, "A database error occurred.");
    assert.deepEqual(res.body.errors, ["Database operation could not be completed."]);
    assert.equal(JSON.stringify(res.body).includes("secret_users"), false);
    assert.equal(JSON.stringify(res.body).includes("password_hash"), false);
    assert.equal(logged.length, 1, "Prisma error detail must be logged server-side");
    assert.ok(JSON.stringify(logged[0]).includes("secret_users"));
  });

  it("hides raw details for PrismaClientUnknownRequestError and logs server-side", () => {
    const prismaError = new Prisma.PrismaClientUnknownRequestError(
      'ERROR: relation "internal_ledger" does not exist',
      { clientVersion: "5.22.0" },
    );

    const res = createMockRes();
    const logged: unknown[][] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      logged.push(args);
    };

    try {
      errorHandler(
        prismaError,
        {} as Request,
        res as unknown as Response,
        noopNext,
      );
    } finally {
      console.error = originalError;
    }

    assert.equal(res.statusCode, 500);
    assert.equal(res.body?.message, "A database error occurred.");
    assert.equal(JSON.stringify(res.body).includes("internal_ledger"), false);
    assert.equal(logged.length, 1);
  });

  it("preserves mapped Prisma codes P2002 (409), P2025 (404), and P2003 (400)", () => {
    const res409 = createMockRes();
    errorHandler(
      new Prisma.PrismaClientKnownRequestError("Unique constraint", {
        code: "P2002",
        clientVersion: "5.22.0",
        meta: { target: ["email"] },
      }),
      {} as Request,
      res409 as unknown as Response,
      noopNext,
    );
    assert.equal(res409.statusCode, 409);

    const res404 = createMockRes();
    errorHandler(
      new Prisma.PrismaClientKnownRequestError("Record not found", {
        code: "P2025",
        clientVersion: "5.22.0",
      }),
      {} as Request,
      res404 as unknown as Response,
      noopNext,
    );
    assert.equal(res404.statusCode, 404);

    const res400 = createMockRes();
    errorHandler(
      new Prisma.PrismaClientKnownRequestError("FK failed", {
        code: "P2003",
        clientVersion: "5.22.0",
      }),
      {} as Request,
      res400 as unknown as Response,
      noopNext,
    );
    assert.equal(res400.statusCode, 400);
  });
});
