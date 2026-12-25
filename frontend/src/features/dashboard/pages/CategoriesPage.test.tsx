import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CategoriesPage } from "./CategoriesPage";

const { createCategoryMock, deleteCategoryMock, getCategoriesMock, getCurrentUserMock, updateCategoryMock } = vi.hoisted(() => ({
  createCategoryMock: vi.fn(),
  deleteCategoryMock: vi.fn(),
  getCategoriesMock: vi.fn(),
  getCurrentUserMock: vi.fn(),
  updateCategoryMock: vi.fn(),
}));

vi.mock("../../../services/api/endpoints", () => ({
  createCategory: createCategoryMock,
  deleteCategory: deleteCategoryMock,
  getCategories: getCategoriesMock,
  getCurrentUser: getCurrentUserMock,
  updateCategory: updateCategoryMock,
}));

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <CategoriesPage />
    </QueryClientProvider>,
  );
}

describe("CategoriesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCategoriesMock.mockResolvedValue({
      items: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
    });
  });

  it("does not show category mutations to a regular user", async () => {
    getCurrentUserMock.mockResolvedValue({
      profile: { id: "11111111-1111-4111-8111-111111111111" },
      roles: ["user"],
    });

    renderPage();

    await screen.findByText("Aucune catégorie disponible");
    expect(screen.queryByRole("button", { name: "Nouvelle catégorie" })).not.toBeInTheDocument();
  });

  it("allows an admin to create a global category", async () => {
    getCurrentUserMock.mockResolvedValue({
      profile: { id: "11111111-1111-4111-8111-111111111111" },
      roles: ["admin"],
    });
    createCategoryMock.mockResolvedValue({
      id: "22222222-2222-4222-8222-222222222222",
      name: "Livres",
      slug: "livres",
      description: null,
      created_at: "2026-12-24T00:00:00.000Z",
      updated_at: "2026-12-24T00:00:00.000Z",
    });

    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Nouvelle catégorie" }));
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Livres" } });
    fireEvent.change(screen.getByLabelText("Slug"), { target: { value: "livres" } });
    fireEvent.click(screen.getByRole("button", { name: "Créer la catégorie" }));

    await waitFor(() => {
      expect(createCategoryMock).toHaveBeenCalledWith({
        name: "Livres",
        slug: "livres",
        description: null,
      });
    });
  });
});
