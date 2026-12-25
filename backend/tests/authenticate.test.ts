import express from "express";
import request from "supertest";
import { createClient, type User } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/config/supabase.js", () => ({
  getSupabaseForUser: vi.fn(),
}));

import { getSupabaseForUser } from "../src/config/supabase.js";
import { authenticate } from "../src/middleware/authenticate.js";
import { errorHandler } from "../src/middleware/errorHandler.js";

const userId = "11111111-1111-4111-8111-111111111111";
const accessToken = "user-access-token";
const user: User = {
  id: userId,
  app_metadata: {},
  user_metadata: {},
  aud: "authenticated",
  created_at: "2026-01-01T00:00:00.000Z",
  email: "person@example.com",
  role: "authenticated",
};
const supabase = createClient("https://example.supabase.co", "publishable-key");
const getUser = vi.spyOn(supabase.auth, "getUser");

function createApp() {
  const app = express();
  app.get("/private", authenticate, (_request, response) => {
    response.json({
      user: response.locals.user,
      accessToken: response.locals.accessToken,
    });
  });
  app.use(errorHandler);
  return app;
}

describe("authenticate middleware", () => {
  beforeEach(() => {
    vi.mocked(getSupabaseForUser).mockReturnValue(supabase);
    getUser.mockReset();
  });

  it("verifies the bearer token through a user-scoped client", async () => {
    getUser.mockResolvedValue({ data: { user }, error: null });

    const response = await request(createApp())
      .get("/private")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      user: {
        id: userId,
        email: "person@example.com",
        authRole: "authenticated",
      },
      accessToken,
    });
    expect(getSupabaseForUser).toHaveBeenCalledWith(accessToken);
    expect(getUser).toHaveBeenCalledWith(accessToken);
  });
});
