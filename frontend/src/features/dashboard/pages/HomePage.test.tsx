import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomePage } from "./HomePage";

vi.mock("../../../services/api/endpoints", () => ({
  getHealth: vi.fn(),
}));

vi.mock("../../../app/providers/AuthProvider", () => ({
  useAuth: () => ({
    user: { email: "test@example.com" },
    signOut: vi.fn(),
  }),
}));

describe("HomePage", () => {
  it("shows the Phase 1 foundation heading", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <HomePage />
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: "Fondations opérationnelles" })).toBeInTheDocument();
  });
});
