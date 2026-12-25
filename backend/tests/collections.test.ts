import express, { type RequestHandler } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { createCollectionsRouter } from "../src/modules/collections/collections.routes.js";
import type { CollectionRecord } from "../src/modules/collections/collections.schema.js";
import type { CollectionsServiceContract } from "../src/modules/collections/collections.service.js";

const userId = "11111111-1111-4111-8111-111111111111";

const collection: CollectionRecord = {
  id: "22222222-2222-4222-8222-222222222222",
  user_id: userId,
  name: "À lire",
  description: null,
  created_at: "2026-12-24T00:00:00.000Z",
  updated_at: "2026-12-24T00:00:00.000Z",
};

const service: CollectionsServiceContract = {
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const testAuthenticate: RequestHandler = (_request, response, next) => {
  response.locals.accessToken = "verified-access-token";
  response.locals.user = { id: userId, email: "user@example.com", authRole: "authenticated" };
  next();
};

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use(
    "/api/v1/collections",
    createCollectionsRouter({ authenticateMiddleware: testAuthenticate, service }),
  );
  app.use(errorHandler);
  return app;
}

describe("Collections API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the verified user identity when creating a collection", async () => {
    vi.mocked(service.create).mockResolvedValue(collection);

    const response = await request(createTestApp())
      .post("/api/v1/collections")
      .send({ name: "À lire" });

    expect(response.status).toBe(201);
    expect(service.create).toHaveBeenCalledWith(
      "verified-access-token",
      userId,
      { name: "À lire" },
    );
    expect(response.body.data.collection.user_id).toBe(userId);
  });

  it("rejects a client-supplied user_id", async () => {
    const response = await request(createTestApp())
      .post("/api/v1/collections")
      .send({ name: "À lire", user_id: "33333333-3333-4333-8333-333333333333" });

    expect(response.status).toBe(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it("rejects requests without a bearer token before accessing collections", async () => {
    const response = await request(createApp()).get("/api/v1/collections");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });
});
