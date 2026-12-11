import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32
    ? process.env.JWT_SECRET
    : "test-jwt-secret-that-is-at-least-32-characters-long";

describe("SEC-07 Disabled Vault API surface (DEV-005)", async () => {
  const { default: app } = await import("../app");
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  after(() => {
    server.close();
  });

  it("returns 404 for GET /api/v1/vault/admin/overview", async () => {
    const res = await fetch(`${baseUrl}/api/v1/vault/admin/overview`);
    assert.equal(res.status, 404);
  });

  it("returns 404 for POST /api/v1/vault/login", async () => {
    const res = await fetch(`${baseUrl}/api/v1/vault/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "secret" }),
    });
    assert.equal(res.status, 404);
  });

  it("returns 404 for GET /api/v1/vault/assets", async () => {
    const res = await fetch(`${baseUrl}/api/v1/vault/assets`);
    assert.equal(res.status, 404);
  });

  it("keeps GET /api/v1/health operational (200)", async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
  });
});
