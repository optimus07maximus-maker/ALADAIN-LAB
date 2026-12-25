import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomePage } from "./HomePage";

vi.mock("../../../services/api/endpoints", () => ({
  getHealth: vi.fn().mockResolvedValue({
    status: "ok",
    service: "aladain-lab-api",
    timestamp: "2026-12-24T00:00:00.000Z",
  }),
}));

describe("HomePage", () => {
  it("shows the dashboard overview and live API status", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <HomePage />
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: "Vue d’ensemble" })).toBeInTheDocument();
    expect(await screen.findByText("API opérationnelle")).toBeInTheDocument();
  });
});
