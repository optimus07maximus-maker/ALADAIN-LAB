import { useQuery } from "@tanstack/react-query";
import { Navigate, Link } from "react-router-dom";
import { getCurrentUser } from "../../../services/api/endpoints";
import { getApiErrorMessage } from "../../../services/api/errorMessage";

export function AdminPage() {
  const currentUserQuery = useQuery({
    queryKey: ["users", "me"],
    queryFn: getCurrentUser,
  });

  if (currentUserQuery.isPending) {
    return <p className="text-sm text-slate-600" role="status">Vérification des permissions…</p>;
  }
  if (currentUserQuery.isError) {
    return (
      <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
        {getApiErrorMessage(currentUserQuery.error)}
      </p>
    );
  }
  if (!currentUserQuery.data.roles.includes("admin")) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Espace sécurisé</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Administration</h1>
        <p className="mt-2 text-sm text-slate-600">
          Les opérations restent autorisées par les rôles vérifiés côté API et par RLS.
        </p>
      </header>
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Référentiels globaux</h2>
        <p className="mt-2 text-sm text-slate-600">Gérez les catégories partagées du catalogue.</p>
        <Link
          className="mt-4 inline-flex rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          to="/dashboard/categories"
        >
          Gérer les catégories
        </Link>
      </article>
    </section>
  );
}
