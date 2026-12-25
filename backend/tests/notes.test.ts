import express, { type RequestHandler } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { createNotesRouter } from "../src/modules/notes/notes.routes.js";
import type { NoteRecord } from "../src/modules/notes/notes.schema.js";
import type { NotesServiceContract } from "../src/modules/notes/notes.service.js";
import type { NoteAttachmentsServiceContract } from "../src/modules/notes/note-attachments.service.js";

const userId = "11111111-1111-4111-8111-111111111111";

const note: NoteRecord = {
  id: "22222222-2222-4222-8222-222222222222",
  user_id: userId,
  collection_id: null,
  title: "Ma note",
  content: "",
  status: "draft",
  created_at: "2026-12-24T00:00:00.000Z",
  updated_at: "2026-12-24T00:00:00.000Z",
};

const service: NotesServiceContract = {
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const attachmentsService: NoteAttachmentsServiceContract = {
  list: vi.fn(),
  create: vi.fn(),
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
    "/api/v1/notes",
    createNotesRouter({ authenticateMiddleware: testAuthenticate, service, attachmentsService }),
  );
  app.use(errorHandler);
  return app;
}

describe("Notes API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the verified user identity instead of accepting user_id from the client", async () => {
    vi.mocked(service.create).mockResolvedValue(note);

    const response = await request(createTestApp())
      .post("/api/v1/notes")
      .send({ title: "Ma note" });

    expect(response.status).toBe(201);
    expect(service.create).toHaveBeenCalledWith(
      "verified-access-token",
      userId,
      { title: "Ma note" },
    );
    expect(response.body.data.note.user_id).toBe(userId);
  });

  it("rejects a client-supplied user_id", async () => {
    const response = await request(createTestApp())
      .post("/api/v1/notes")
      .send({ title: "Ma note", user_id: "33333333-3333-4333-8333-333333333333" });

    expect(response.status).toBe(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it("rejects requests without a bearer token before accessing notes", async () => {
    const response = await request(createApp()).get("/api/v1/notes");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("streams a note attachment through the authenticated user context", async () => {
    const attachment = {
      id: "44444444-4444-4444-8444-444444444444",
      user_id: userId,
      note_id: note.id,
      file_name: "preuve.png",
      file_path: `${userId}/${note.id}/55555555-5555-4555-8555-555555555555`,
      mime_type: "image/png",
      file_size: 8,
      created_at: "2026-12-24T00:00:00.000Z",
      signed_url: "https://example.test/signed-file",
      expires_at: "2026-12-24T01:00:00.000Z",
    };
    vi.mocked(attachmentsService.create).mockResolvedValue(attachment);

    const response = await request(createTestApp())
      .post(`/api/v1/notes/${note.id}/attachments`)
      .query({ name: "preuve.png" })
      .set("Content-Type", "image/png")
      .send(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));

    expect(response.status).toBe(201);
    expect(attachmentsService.create).toHaveBeenCalledWith(
      "verified-access-token",
      userId,
      note.id,
      "preuve.png",
      "image/png",
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    );
    expect(response.body.data.attachment.user_id).toBe(userId);
  });
});
