import express, { type RequestHandler } from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { authorize } from "../src/middleware/authorize.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { requireOwnership } from "../src/middleware/requireOwnership.js";
import type { UserRole } from "../src/shared/auth/roles.js";

const userId = "11111111-1111-4111-8111-111111111111";
const otherUserId = "22222222-2222-4222-8222-222222222222";

function createApp(roles?: UserRole[], ownerId = userId) {
  const app = express();
  const authenticated: RequestHandler = (_request, response, next) => {
    response.locals.user = { id: userId, email: null, authRole: "authenticated" };
    if (roles) response.locals.roles = roles;
    next();
  };

  app.get("/admin", authenticated, authorize("admin"), (_request, response) => {
    response.status(200).json({ success: true });
  });
  app.get(
    "/owned",
    authenticated,
    requireOwnership(async () => ownerId),
    (_request, response) => response.status(200).json({ success: true }),
  );
  app.use(errorHandler);
  return app;
}

describe("authorization middleware", () => {
  it("allows an admin role loaded into server context", async () => {
    const response = await request(createApp(["user", "admin"])).get("/admin");
    expect(response.status).toBe(200);
  });

  it("does not grant a role supplied in the request body", async () => {
    const response = await request(createApp(["user"])).get("/admin").send({ role: "admin" });
    expect(response.status).toBe(403);
  });

  it("requires ownership and hides resources owned by another user", async () => {
    const allowed = await request(createApp(["user"])).get("/owned");
    const denied = await request(createApp(["user"], otherUserId)).get("/owned");

    expect(allowed.status).toBe(200);
    expect(denied.status).toBe(404);
  });
});
