import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TagsPage } from "./TagsPage";

const { createTagMock, deleteTagMock, getTagsMock, updateTagMock } = vi.hoisted(() => ({
  createTagMock: vi.fn(),
  deleteTagMock: vi.fn(),
  getTagsMock: vi.fn(),
  updateTagMock: vi.fn(),
}));

vi.mock("../../../services/api/endpoints", () => ({
  createTag: createTagMock,
  deleteTag: deleteTagMock,
  getTags: getTagsMock,
  updateTag: updateTagMock,
}));

describe("TagsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getTagsMock.mockResolvedValue({
      items: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
    });
  });

  it("creates a tag through the API", async () => {
    createTagMock.mockResolvedValue({
      id: "22222222-2222-4222-8222-222222222222",
      user_id: "11111111-1111-4111-8111-111111111111",
      name: "Architecture",
      created_at: "2026-12-24T00:00:00.000Z",
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <TagsPage />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Nouveau tag" }));
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Architecture" } });
    fireEvent.click(screen.getByRole("button", { name: "Créer le tag" }));

    await waitFor(() => {
      expect(createTagMock).toHaveBeenCalledWith({ name: "Architecture" });
    });
  });
});
