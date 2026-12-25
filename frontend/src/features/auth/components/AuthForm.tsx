import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../../app/providers/AuthProvider";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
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
      const message = caught instanceof Error ? caught.message : "Échec de l'authentification";
      const normalizedMessage = message.toLowerCase();
      if (normalizedMessage === "email not confirmed") {
        setError(
          "Cette adresse n’est pas confirmée dans Supabase. Désactiver la confirmation ne valide pas les comptes créés auparavant : confirmez ce compte dans Authentication > Users, ou créez un nouveau compte.",
        );
      } else if (
        normalizedMessage === "invalid login credentials"
        || normalizedMessage === "invalid credentials"
      ) {
        setError("Adresse e-mail ou mot de passe incorrect.");
      } else {
        setError(message);
      }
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
        <span className="relative mt-1 block">
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10"
            type={isPasswordVisible ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />
          <button
            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700"
            type="button"
            aria-label={isPasswordVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            aria-pressed={isPasswordVisible}
            onClick={() => setIsPasswordVisible((visible) => !visible)}
          >
            {isPasswordVisible ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
          </button>
        </span>
      </label>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
      <button className="w-full rounded-lg bg-brand-600 px-4 py-2 font-medium text-white" type="submit">
        {mode === "login" ? "Se connecter" : "Créer le compte"}
      </button>
    </form>
  );
}
