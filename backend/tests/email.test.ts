import { beforeEach, describe, expect, it, vi } from "vitest";

const { send } = vi.hoisted(() => ({
  send: vi.fn(),
}));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

import { sendEmail } from "../src/services/email.js";

describe("sendEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends an email through Resend and returns its data", async () => {
    const data = { id: "email-id" };
    send.mockResolvedValueOnce({ data, error: null });

    await expect(
      sendEmail("user@example.com", "Subject", "<p>Hello</p>"),
    ).resolves.toEqual(data);
    expect(send).toHaveBeenCalledWith({
      from: "ALADAIN LAB <onboarding@resend.dev>",
      to: ["user@example.com"],
      subject: "Subject",
      html: "<p>Hello</p>",
    });
  });

  it("throws when Resend reports an error", async () => {
    send.mockResolvedValueOnce({
      data: null,
      error: { message: "Invalid API key" },
    });
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      sendEmail("user@example.com", "Subject", "<p>Hello</p>"),
    ).rejects.toThrow("Invalid API key");
    expect(logError).toHaveBeenCalledWith("Erreur Resend:", {
      message: "Invalid API key",
    });
  });
});
