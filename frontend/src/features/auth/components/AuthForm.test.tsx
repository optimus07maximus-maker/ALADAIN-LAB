import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthForm } from "./AuthForm";

const { signIn, signUp } = vi.hoisted(() => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
}));

vi.mock("../../../app/providers/AuthProvider", () => ({
  useAuth: () => ({ signIn, signUp }),
}));

describe("AuthForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
  });

  it("toggles password visibility without submitting the form", () => {
    render(<AuthForm mode="login" />);

    const password = screen.getByLabelText("Mot de passe");
    expect(password).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Afficher le mot de passe" }));
    expect(password).toHaveAttribute("type", "text");

    fireEvent.click(screen.getByRole("button", { name: "Masquer le mot de passe" }));
    expect(password).toHaveAttribute("type", "password");
    expect(signIn).not.toHaveBeenCalled();
  });

  it("explains how to resolve an unconfirmed existing Supabase account", async () => {
    signIn.mockRejectedValueOnce(new Error("Email not confirmed"));
    render(<AuthForm mode="login" />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "user@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    await waitFor(() => {
      expect(screen.getByText(/Désactiver la confirmation ne valide pas les comptes créés auparavant/)).toBeInTheDocument();
    });
  });

  it("shows a clear error for invalid login credentials", async () => {
    signIn.mockRejectedValueOnce(new Error("Invalid login credentials"));
    render(<AuthForm mode="login" />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "user@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    await waitFor(() => {
      expect(screen.getByText("Adresse e-mail ou mot de passe incorrect.")).toBeInTheDocument();
    });
  });
});
