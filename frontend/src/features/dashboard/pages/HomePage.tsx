import { useQuery } from "@tanstack/react-query";
import { Activity, CircleAlert, Database, Server } from "lucide-react";
import { getHealth } from "../../../services/api/endpoints";

export function HomePage() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
  });

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Espace de travail</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Vue d’ensemble</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Retrouvez ici vos contenus et l’état des services ALADAIN LAB.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-brand-50 p-2 text-brand-700">
              <Activity aria-hidden="true" size={20} />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">Vos activités récentes</h2>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Les notes, documents et produits apparaîtront ici lorsque leurs modules seront reliés à l’API.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-slate-100 p-2 text-slate-700">
              <Database aria-hidden="true" size={20} />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">État de l’API</h2>
          </div>
          <div className="mt-4" aria-live="polite">
            {health.isPending && (
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <CircleAlert aria-hidden="true" className="text-amber-500" size={18} />
                Vérification en cours…
              </p>
            )}
            {health.isError && (
              <p className="flex items-center gap-2 text-sm text-red-700">
                <CircleAlert aria-hidden="true" size={18} />
                API inaccessible
              </p>
            )}
            {health.isSuccess && (
              <p className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                <Server aria-hidden="true" size={18} />
                API opérationnelle
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Les données du tableau de bord arrivent ensuite</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
          Les indicateurs et listes seront affichés à partir de vos données réelles dès que les endpoints métier seront disponibles.
        </p>
      </section>
    </div>
  );
}
