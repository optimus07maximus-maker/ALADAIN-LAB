import { useState, type FormEvent } from "react";
import { useAuth } from "../../../app/providers/AuthProvider";

export function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await updatePassword(password);
      setMessage("Mot de passe modifié.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Impossible de modifier le mot de passe");
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Nouveau mot de passe</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Nouveau mot de passe
          <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required />
        </label>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p>}
        <button className="w-full rounded-lg bg-brand-600 px-4 py-2 font-medium text-white" type="submit">Modifier le mot de passe</button>
      </form>
    </main>
  );
}
