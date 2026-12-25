import express, { type RequestHandler } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { createUsersRouter } from "../src/modules/users/users.routes.js";
import type { ProfileRecord } from "../src/modules/users/users.schema.js";
import type { UsersServiceContract } from "../src/modules/users/users.service.js";

const userId = "11111111-1111-4111-8111-111111111111";

const profile: ProfileRecord = {
  id: userId,
  full_name: "Ada Lovelace",
  username: "ada",
  avatar_url: null,
  phone: null,
  created_at: "2026-12-24T00:00:00.000Z",
  updated_at: "2026-12-24T00:00:00.000Z",
};

const service: UsersServiceContract = {
  getMe: vi.fn(),
  updateMe: vi.fn(),
};

const testAuthenticate: RequestHandler = (_request, response, next) => {
  response.locals.accessToken = "verified-access-token";
  response.locals.user = {
    id: userId,
    email: "user@example.com",
    authRole: "authenticated",
  };
  next();
};

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use(
    "/api/v1/users",
    createUsersRouter({ authenticateMiddleware: testAuthenticate, service }),
  );
  app.use(errorHandler);
  return app;
}

describe("Users API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the authenticated user's profile and database roles", async () => {
    vi.mocked(service.getMe).mockResolvedValue({
      profile,
      roles: ["user", "moderator"],
    });

    const response = await request(createTestApp()).get("/api/v1/users/me");

    expect(response.status).toBe(200);
    expect(service.getMe).toHaveBeenCalledWith("verified-access-token", userId);
    expect(response.body.data).toEqual({
      profile,
      roles: ["user", "moderator"],
    });
  });

  it("rejects client-supplied identity and role fields on profile updates", async () => {
    const response = await request(createTestApp())
      .patch("/api/v1/users/me")
      .send({ full_name: "Ada", user_id: "33333333-3333-4333-8333-333333333333", role: "admin" });

    expect(response.status).toBe(400);
    expect(service.updateMe).not.toHaveBeenCalled();
  });

  it("rejects requests without a bearer token", async () => {
    const response = await request(createApp()).get("/api/v1/users/me");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });
});
