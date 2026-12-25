import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CollectionsPage } from "./CollectionsPage";

const { createCollectionMock, deleteCollectionMock, getCollectionsMock, updateCollectionMock } = vi.hoisted(() => ({
  createCollectionMock: vi.fn(),
  deleteCollectionMock: vi.fn(),
  getCollectionsMock: vi.fn(),
  updateCollectionMock: vi.fn(),
}));

vi.mock("../../../services/api/endpoints", () => ({
  createCollection: createCollectionMock,
  deleteCollection: deleteCollectionMock,
  getCollections: getCollectionsMock,
  updateCollection: updateCollectionMock,
}));

const collection = {
  id: "22222222-2222-4222-8222-222222222222",
  user_id: "11111111-1111-4111-8111-111111111111",
  name: "À lire",
  description: "Articles à consulter",
  created_at: "2026-12-24T00:00:00.000Z",
  updated_at: "2026-12-24T00:00:00.000Z",
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <CollectionsPage />
    </QueryClientProvider>,
  );
}

describe("CollectionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getCollectionsMock.mockResolvedValue({
      items: [collection],
      pagination: { page: 1, pageSize: 10, total: 1 },
    });
  });

  it("creates a collection through the API", async () => {
    createCollectionMock.mockResolvedValue(collection);
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: "Nouvelle collection" }));
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "À lire" } });
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Articles à consulter" } });
    fireEvent.click(screen.getByRole("button", { name: "Créer la collection" }));

    await waitFor(() => {
      expect(createCollectionMock).toHaveBeenCalledWith({
        name: "À lire",
        description: "Articles à consulter",
      });
    });
  });

  it("confirms collection deletion while preserving associated notes", async () => {
    deleteCollectionMock.mockResolvedValue(undefined);
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Supprimer À lire" }));

    expect(confirm).toHaveBeenCalledWith(
      "Supprimer « À lire » ? Les notes associées seront conservées sans collection.",
    );
    await waitFor(() => {
      expect(deleteCollectionMock).toHaveBeenCalledWith(collection.id);
    });
    confirm.mockRestore();
  });
});
