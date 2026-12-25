import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { getApiErrorMessage } from "./errorMessage";

describe("getApiErrorMessage", () => {
  it("gives actionable guidance when the API cannot be reached", () => {
    expect(getApiErrorMessage(new AxiosError("Network Error", "ERR_NETWORK"))).toContain(
      "Vérifiez l’URL, le proxy et que le backend est démarré",
    );
  });

  it("uses the API error returned by the backend", () => {
    const error = new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, {
      data: { error: { message: "Note not found" } },
      status: 404,
      statusText: "Not Found",
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
    });

    expect(getApiErrorMessage(error)).toBe("Note not found");
  });
});
