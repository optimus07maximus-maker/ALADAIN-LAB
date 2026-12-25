import express, { type RequestHandler } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { createTagsRouter } from "../src/modules/tags/tags.routes.js";
import type { TagRecord } from "../src/modules/tags/tags.schema.js";
import type { TagsServiceContract } from "../src/modules/tags/tags.service.js";

const userId = "11111111-1111-4111-8111-111111111111";

const tag: TagRecord = {
  id: "22222222-2222-4222-8222-222222222222",
  user_id: userId,
  name: "Architecture",
  created_at: "2026-12-24T00:00:00.000Z",
};

const service: TagsServiceContract = {
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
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
  app.use("/api/v1/tags", createTagsRouter({
    authenticateMiddleware: testAuthenticate,
    service,
  }));
  app.use(errorHandler);
  return app;
}

describe("Tags API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a tag for the verified user", async () => {
    vi.mocked(service.create).mockResolvedValue(tag);

    const response = await request(createTestApp())
      .post("/api/v1/tags")
      .send({ name: "Architecture" });

    expect(response.status).toBe(201);
    expect(service.create).toHaveBeenCalledWith(
      "verified-access-token",
      userId,
      { name: "Architecture" },
    );
    expect(response.body.data.tag.user_id).toBe(userId);
  });

  it("rejects client-supplied ownership fields", async () => {
    const response = await request(createTestApp())
      .post("/api/v1/tags")
      .send({ name: "Architecture", user_id: "33333333-3333-4333-8333-333333333333" });

    expect(response.status).toBe(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it("rejects requests without a bearer token", async () => {
    const response = await request(createApp()).get("/api/v1/tags");
    expect(response.status).toBe(401);
  });
});
