import express, { type RequestHandler } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { createCategoriesRouter } from "../src/modules/categories/categories.routes.js";
import type { CategoryRecord } from "../src/modules/categories/categories.schema.js";
import type { CategoriesServiceContract } from "../src/modules/categories/categories.service.js";

const category: CategoryRecord = {
  id: "22222222-2222-4222-8222-222222222222",
  name: "Livres",
  slug: "livres",
  description: null,
  created_at: "2026-12-24T00:00:00.000Z",
  updated_at: "2026-12-24T00:00:00.000Z",
};

const service: CategoriesServiceContract = {
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const testAuthenticate: RequestHandler = (_request, response, next) => {
  response.locals.accessToken = "verified-access-token";
  response.locals.user = {
    id: "11111111-1111-4111-8111-111111111111",
    email: "user@example.com",
    authRole: "authenticated",
  };
  next();
};

function createTestApp(roles: Array<"user" | "moderator" | "admin"> = ["user"]) {
  const loadRoles: RequestHandler = (_request, response, next) => {
    response.locals.roles = roles;
    next();
  };
  const app = express();
  app.use(express.json());
  app.use("/api/v1/categories", createCategoriesRouter({
    authenticateMiddleware: testAuthenticate,
    loadRolesMiddleware: loadRoles,
    service,
  }));
  app.use(errorHandler);
  return app;
}

describe("Categories API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows authenticated users to read the shared category list", async () => {
    vi.mocked(service.list).mockResolvedValue({ items: [category], total: 1 });

    const response = await request(createTestApp()).get("/api/v1/categories");

    expect(response.status).toBe(200);
    expect(response.body.data.items).toEqual([category]);
  });

  it("allows admins, but not regular users, to create categories", async () => {
    vi.mocked(service.create).mockResolvedValue(category);

    const forbidden = await request(createTestApp(["user"]))
      .post("/api/v1/categories")
      .send({ name: "Livres", slug: "livres" });
    const created = await request(createTestApp(["admin"]))
      .post("/api/v1/categories")
      .send({ name: "Livres", slug: "livres" });

    expect(forbidden.status).toBe(403);
    expect(created.status).toBe(201);
    expect(service.create).toHaveBeenCalledOnce();
    expect(service.create).toHaveBeenCalledWith(
      "verified-access-token",
      { name: "Livres", slug: "livres" },
    );
  });

  it("rejects requests without a bearer token", async () => {
    const response = await request(createApp()).get("/api/v1/categories");
    expect(response.status).toBe(401);
  });
});
