import express, { type RequestHandler } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { createNotesRouter } from "../src/modules/notes/notes.routes.js";
import type { NoteTagsServiceContract } from "../src/modules/notes/note-tags.service.js";

const userId = "11111111-1111-4111-8111-111111111111";
const noteId = "22222222-2222-4222-8222-222222222222";
const tagId = "33333333-3333-4333-8333-333333333333";

const service: NoteTagsServiceContract = {
  list: vi.fn(),
  replace: vi.fn(),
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
  app.use("/api/v1/notes", createNotesRouter({
    authenticateMiddleware: testAuthenticate,
    tagsService: service,
  }));
  app.use(errorHandler);
  return app;
}

describe("Note tags API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("replaces a note's tags using the authenticated identity", async () => {
    vi.mocked(service.replace).mockResolvedValue([]);

    const response = await request(createTestApp())
      .put(`/api/v1/notes/${noteId}/tags`)
      .send({ tag_ids: [tagId] });

    expect(response.status).toBe(200);
    expect(service.replace).toHaveBeenCalledWith(
      "verified-access-token",
      userId,
      noteId,
      { tag_ids: [tagId] },
    );
  });

  it("rejects duplicate tag IDs before calling the service", async () => {
    const response = await request(createTestApp())
      .put(`/api/v1/notes/${noteId}/tags`)
      .send({ tag_ids: [tagId, tagId] });

    expect(response.status).toBe(400);
    expect(service.replace).not.toHaveBeenCalled();
  });
});
