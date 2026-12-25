import { Link, Navigate, useLocation } from "react-router-dom";
import { AuthForm } from "../components/AuthForm";
import { useAuth } from "../../../app/providers/AuthProvider";

export function AuthPage() {
  const location = useLocation();
  const { isLoading, session, sessionError } = useAuth();
  const isRegister = location.pathname === "/register";

  if (isLoading) {
    return <div className="p-6 text-slate-600">Vérification de la session...</div>;
  }
  if (sessionError) {
    return (
      <div className="mx-auto max-w-md px-6 py-16" role="alert">
        <p className="font-medium text-red-800">La session n’a pas pu être vérifiée.</p>
        <p className="mt-1 text-sm text-red-700">{sessionError}</p>
        <p className="mt-2 text-sm text-slate-600">Rechargez la page pour réessayer.</p>
      </div>
    );
  }
  if (session) return <Navigate to="/dashboard" replace />;

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">
        {isRegister ? "Créer un compte" : "Connexion"}
      </h1>
      <AuthForm mode={isRegister ? "register" : "login"} />
      <p className="mt-5 text-center text-sm text-slate-600">
        {isRegister ? "Déjà inscrit ?" : "Pas encore de compte ?"}{" "}
        <Link className="text-brand-700" to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Se connecter" : "Créer un compte"}
        </Link>
      </p>
      {!isRegister && (
        <Link className="mt-3 block text-center text-sm text-brand-700" to="/forgot-password">
          Mot de passe oublié ?
        </Link>
      )}
    </main>
  );
}
