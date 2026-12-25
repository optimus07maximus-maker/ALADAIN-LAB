import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AuthPage } from "./AuthPage";

const { useAuthMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
}));

vi.mock("../../../app/providers/AuthProvider", () => ({
  useAuth: useAuthMock,
}));

describe("authentication routes", () => {
  it("redirects an authenticated user from login to the dashboard", () => {
    useAuthMock.mockReturnValue({ isLoading: false, session: {} });

    render(
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { from: "/dashboard/notes" } }]}>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/dashboard" element={<p>Tableau de bord</p>} />
          <Route path="/dashboard/notes" element={<p>Notes privées</p>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Tableau de bord")).toBeInTheDocument();
    expect(screen.queryByText("Notes privées")).not.toBeInTheDocument();
  });

  it("does not render a public auth form when the session check failed", () => {
    useAuthMock.mockReturnValue({
      isLoading: false,
      session: null,
      sessionError: "Supabase indisponible",
    });

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Supabase indisponible");
    expect(screen.queryByRole("button", { name: "Se connecter" })).not.toBeInTheDocument();
  });

  it("returns unauthenticated users to login after a protected route", () => {
    useAuthMock.mockReturnValue({ isLoading: false, session: null });

    render(
      <MemoryRouter initialEntries={["/dashboard/notes"]}>
        <Routes>
          <Route path="/dashboard/notes" element={<ProtectedRoute />}>
            <Route index element={<p>Notes privées</p>} />
          </Route>
          <Route path="/login" element={<p>Connexion</p>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Connexion")).toBeInTheDocument();
  });
});
