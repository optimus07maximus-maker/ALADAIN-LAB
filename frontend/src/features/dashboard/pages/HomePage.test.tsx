import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HomePage } from "./HomePage";

const { getHealthMock, getNoteAttachmentsMock, getNotesMock } = vi.hoisted(() => ({
  getHealthMock: vi.fn(),
  getNoteAttachmentsMock: vi.fn(),
  getNotesMock: vi.fn(),
}));

vi.mock("../../../services/api/endpoints", () => ({
  getHealth: getHealthMock,
  getNoteAttachments: getNoteAttachmentsMock,
  getNotes: getNotesMock,
}));

describe("HomePage", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    getHealthMock.mockResolvedValue({
      status: "ok",
      service: "aladain-lab-api",
      timestamp: "2026-12-24T00:00:00.000Z",
    });
    getNotesMock.mockResolvedValue({
      items: [],
      pagination: { page: 1, pageSize: 6, total: 0 },
    });
    getNoteAttachmentsMock.mockResolvedValue([]);
  });

  it("shows the dashboard overview and live API status", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <HomePage />
        </QueryClientProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Vue d’ensemble" })).toBeInTheDocument();
    expect(await screen.findByText("API opérationnelle")).toBeInTheDocument();
  });

  it("shows a published note with its first attached image in the overview", async () => {
    const note = {
      id: "22222222-2222-4222-8222-222222222222",
      user_id: "11111111-1111-4111-8111-111111111111",
      collection_id: null,
      title: "Note publiée",
      content: "Contenu publié",
      status: "published" as const,
      created_at: "2026-12-24T00:00:00.000Z",
      updated_at: "2026-12-24T00:00:00.000Z",
    };
    getNotesMock.mockResolvedValue({
      items: [note],
      pagination: { page: 1, pageSize: 6, total: 1 },
    });
    getNoteAttachmentsMock.mockResolvedValue([
      {
        id: "44444444-4444-4444-8444-444444444444",
        user_id: note.user_id,
        note_id: note.id,
        file_name: "couverture.png",
        file_path: `${note.user_id}/${note.id}/55555555-5555-4555-8555-555555555555`,
        mime_type: "image/png",
        file_size: 128,
        created_at: "2026-12-24T00:00:00.000Z",
        signed_url: "https://example.test/cover.png",
        expires_at: "2026-12-24T01:00:00.000Z",
      },
    ]);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <HomePage />
        </QueryClientProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Note publiée" })).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "Image de couverture de Note publiée" }))
      .toHaveAttribute("src", "https://example.test/cover.png");
    expect(getNotesMock).toHaveBeenCalledWith(expect.objectContaining({ status: "published" }));
  });
});
