import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthProvider";

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await resetPassword(email);
      setMessage("Si le compte existe, un email de réinitialisation a été envoyé.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Impossible d'envoyer l'email");
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Mot de passe oublié</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Email
          <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p>}
        <button className="w-full rounded-lg bg-brand-600 px-4 py-2 font-medium text-white" type="submit">Envoyer le lien</button>
      </form>
      <Link className="mt-5 block text-center text-sm text-brand-700" to="/login">Retour à la connexion</Link>
    </main>
  );
}
