import { useState, type FormEvent } from "react";
import { useAuth } from "../../../app/providers/AuthProvider";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      if (mode === "login") await signIn(email, password);
      else {
        await signUp(email, password);
        setSuccess("Compte créé. Vérifiez votre email si la confirmation est activée.");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Échec de l'authentification");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block text-sm font-medium text-slate-700">
        Email
        <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Mot de passe
        <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required />
      </label>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
      <button className="w-full rounded-lg bg-brand-600 px-4 py-2 font-medium text-white" type="submit">
        {mode === "login" ? "Se connecter" : "Créer le compte"}
      </button>
    </form>
  );
}
