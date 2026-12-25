import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { DashboardLayout } from "./DashboardLayout";

const { getCurrentUserMock, signOutMock, useAuthMock } = vi.hoisted(() => ({
  getCurrentUserMock: vi.fn(),
  signOutMock: vi.fn(),
  useAuthMock: vi.fn(),
}));

vi.mock("../../../app/providers/AuthProvider", () => ({
  useAuth: useAuthMock,
}));

vi.mock("../../../services/api/endpoints", () => ({
  getCurrentUser: getCurrentUserMock,
}));

function NotesDestination() {
  const location = useLocation();
  return (
    <>
      <p>Notes chargées</p>
      <p>{location.search}</p>
    </>
  );
}

describe("DashboardLayout", () => {
  it("searches notes, navigates through the sidebar, and signs out to login", async () => {
    signOutMock.mockResolvedValue(undefined);
    getCurrentUserMock.mockResolvedValue({
      profile: { id: "11111111-1111-4111-8111-111111111111" },
      roles: ["user"],
    });
    useAuthMock.mockReturnValue({
      user: { email: "test@example.com" },
      signOut: signOutMock,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <Routes>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<p>Vue d’ensemble chargée</p>} />
              <Route path="notes" element={<NotesDestination />} />
            </Route>
            <Route path="/login" element={<p>Connexion chargée</p>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Mes notes" }));
    expect(await screen.findByText("Notes chargées")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox", { name: "Rechercher des notes" }), {
      target: { value: "architecture" },
    });
    fireEvent.submit(screen.getByRole("search"));
    expect(await screen.findByText("?q=architecture")).toBeInTheDocument();

    fireEvent.click(screen.getByText("test@example.com", { selector: "span" }));
    fireEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));
    expect(await screen.findByText("Connexion chargée")).toBeInTheDocument();
    expect(signOutMock).toHaveBeenCalledOnce();
  });
});
