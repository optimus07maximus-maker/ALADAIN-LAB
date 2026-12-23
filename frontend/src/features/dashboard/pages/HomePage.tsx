import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, CircleAlert, Database, Server } from "lucide-react";
import { getHealth } from "../../../services/api/endpoints";
import { useAuth } from "../../../app/providers/AuthProvider";

export function HomePage() {
  const { user, signOut } = useAuth();
  const health = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
  });

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <p className="text-sm font-medium uppercase tracking-wide text-brand-600">Phase 1</p>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-sm text-slate-600">{user?.email}</p>
        <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium" onClick={() => void signOut()}>
          Se déconnecter
        </button>
      </div>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Fondations opérationnelles</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Vérifiez que le frontend React communique correctement avec l'API Express.
      </p>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <Server className="h-5 w-5 text-brand-600" />
          <h2 className="mt-3 font-semibold">Frontend</h2>
          <p className="mt-1 text-sm text-slate-600">React + Vite + TypeScript</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <Database className="h-5 w-5 text-brand-600" />
          <h2 className="mt-3 font-semibold">Backend</h2>
          <p className="mt-1 text-sm text-slate-600">Express + TypeScript</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          {health.isPending ? (
            <CircleAlert className="h-5 w-5 text-orange-500" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          )}
          <h2 className="mt-3 font-semibold">API</h2>
          {health.isPending && <p className="mt-1 text-sm text-slate-600">Connexion en cours...</p>}
          {health.isError && <p className="mt-1 text-sm text-red-600">API inaccessible</p>}
          {health.isSuccess && <p className="mt-1 text-sm text-emerald-700">API opérationnelle</p>}
        </article>
      </section>
    </main>
  );
}
