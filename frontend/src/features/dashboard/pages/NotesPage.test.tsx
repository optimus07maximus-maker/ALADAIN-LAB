import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NotesPage } from "./NotesPage";

const {
  createNoteMock,
  deleteNoteMock,
  getAllCollectionsMock,
  getAllTagsMock,
  getNoteTagsMock,
  getNotesMock,
  replaceNoteTagsMock,
  updateNoteMock,
} = vi.hoisted(() => ({
  createNoteMock: vi.fn(),
  deleteNoteMock: vi.fn(),
  getAllCollectionsMock: vi.fn(),
  getAllTagsMock: vi.fn(),
  getNoteTagsMock: vi.fn(),
  getNotesMock: vi.fn(),
  replaceNoteTagsMock: vi.fn(),
  updateNoteMock: vi.fn(),
}));

const collection = {
  id: "33333333-3333-4333-8333-333333333333",
  user_id: "11111111-1111-4111-8111-111111111111",
  name: "À lire",
  description: null,
  created_at: "2026-12-24T00:00:00.000Z",
  updated_at: "2026-12-24T00:00:00.000Z",
};

vi.mock("../../../services/api/endpoints", () => ({
  createNote: createNoteMock,
  deleteNote: deleteNoteMock,
  getAllCollections: getAllCollectionsMock,
  getAllTags: getAllTagsMock,
  getNoteTags: getNoteTagsMock,
  getNotes: getNotesMock,
  replaceNoteTags: replaceNoteTagsMock,
  updateNote: updateNoteMock,
}));

describe("NotesPage", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getNotesMock.mockResolvedValue({
      items: [],
      pagination: { page: 1, pageSize: 10, total: 0 },
    });
    getAllCollectionsMock.mockResolvedValue([collection]);
    getAllTagsMock.mockResolvedValue([]);
    getNoteTagsMock.mockResolvedValue([]);
    replaceNoteTagsMock.mockResolvedValue([]);
  });

  it("creates a note through the API from the editor", async () => {
    createNoteMock.mockResolvedValue({
      id: "22222222-2222-4222-8222-222222222222",
      title: "Idée de projet",
      content: "Contenu",
      status: "draft",
      user_id: "11111111-1111-4111-8111-111111111111",
      collection_id: null,
      created_at: "2026-12-24T00:00:00.000Z",
      updated_at: "2026-12-24T00:00:00.000Z",
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter initialEntries={["/dashboard/notes"]}>
        <QueryClientProvider client={queryClient}>
          <NotesPage />
        </QueryClientProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Nouvelle note" }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Créer la note" })).toBeEnabled();
    });
    fireEvent.change(screen.getByLabelText("Titre"), { target: { value: "Idée de projet" } });
    fireEvent.change(screen.getByLabelText("Contenu"), { target: { value: "Contenu" } });
    fireEvent.change(screen.getByLabelText("Collection"), { target: { value: collection.id } });
    fireEvent.click(screen.getByRole("button", { name: "Créer la note" }));

    await waitFor(() => {
      expect(createNoteMock).toHaveBeenCalledWith({
        title: "Idée de projet",
        content: "Contenu",
        collection_id: collection.id,
      });
    });
  });

  it("uses the note search query from the URL", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter initialEntries={["/dashboard/notes?q=architecture"]}>
        <QueryClientProvider client={queryClient}>
          <NotesPage />
        </QueryClientProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(getNotesMock).toHaveBeenCalledWith(
        expect.objectContaining({ q: "architecture" }),
      );
    });
  });

  it("publishes a note and announces that it is available in the overview", async () => {
    const note = {
      id: "22222222-2222-4222-8222-222222222222",
      title: "Note à publier",
      content: "Contenu",
      status: "draft" as const,
      user_id: "11111111-1111-4111-8111-111111111111",
      collection_id: null,
      created_at: "2026-12-24T00:00:00.000Z",
      updated_at: "2026-12-24T00:00:00.000Z",
    };
    getNotesMock.mockResolvedValue({
      items: [note],
      pagination: { page: 1, pageSize: 10, total: 1 },
    });
    updateNoteMock.mockResolvedValue({ ...note, status: "published" });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter initialEntries={["/dashboard/notes"]}>
        <QueryClientProvider client={queryClient}>
          <NotesPage />
        </QueryClientProvider>
      </MemoryRouter>,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Publier Note à publier" }));

    await waitFor(() => {
      expect(updateNoteMock).toHaveBeenCalledWith(note.id, { status: "published" });
    });
    expect(await screen.findByText("Note publiée dans la vue d’ensemble.")).toBeInTheDocument();
  });

  it("shows collection and tag API errors with working retry actions", async () => {
    getAllCollectionsMock.mockRejectedValueOnce(new Error("Collections API unavailable"));
    getAllTagsMock.mockRejectedValueOnce(new Error("Tags API unavailable"));

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter initialEntries={["/dashboard/notes"]}>
        <QueryClientProvider client={queryClient}>
          <NotesPage />
        </QueryClientProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Nouvelle note" }));
    expect(await screen.findByText(/Collections API unavailable/)).toBeInTheDocument();
    expect(await screen.findByText(/Tags API unavailable/)).toBeInTheDocument();
    const retryButtons = screen.getAllByRole("button", { name: "Réessayer" });
    expect(retryButtons).toHaveLength(2);

    fireEvent.click(retryButtons[0]);
    await waitFor(() => {
      expect(screen.getByLabelText("Collection")).toBeEnabled();
    });
  });
});
