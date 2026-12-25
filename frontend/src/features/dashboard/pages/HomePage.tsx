import { useQueries, useQuery } from "@tanstack/react-query";
import { Activity, CircleAlert, Database, Server } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getHealth,
  getNoteAttachments,
  getNotes,
} from "../../../services/api/endpoints";
import { getApiErrorMessage } from "../../../services/api/errorMessage";

export function HomePage() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
  });
  const publishedNotes = useQuery({
    queryKey: ["notes", "overview", "published"],
    queryFn: () =>
      getNotes({
        page: 1,
        pageSize: 6,
        status: "published",
        sort: "updated_at",
        order: "desc",
      }),
  });
  const attachmentQueries = useQueries({
    queries: (publishedNotes.data?.items ?? []).map((note) => ({
      queryKey: ["note-attachments", note.id],
      queryFn: () => getNoteAttachments(note.id),
    })),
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
            Publiez une note pour la retrouver dans la Vue d’ensemble. Vos autres contenus apparaîtront ici
            lorsque leurs modules seront reliés à l’API.
          </p>
          <Link className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline" to="/dashboard/notes">
            Gérer mes notes
          </Link>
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

      <section aria-labelledby="published-notes-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900" id="published-notes-title">Notes publiées</h2>
            <p className="mt-1 text-sm text-slate-600">Vos notes publiées et leurs images jointes.</p>
          </div>
          <Link className="text-sm font-semibold text-brand-700 hover:underline" to="/dashboard/notes">
            Toutes mes notes
          </Link>
        </div>

        {publishedNotes.isPending && (
          <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600" role="status">
            Chargement des notes publiées…
          </p>
        )}
        {publishedNotes.isError && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" role="alert">
            {getApiErrorMessage(publishedNotes.error)}
          </p>
        )}
        {publishedNotes.isSuccess && publishedNotes.data.items.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-medium text-slate-800">Aucune note publiée pour le moment.</p>
            <p className="mt-1 text-sm text-slate-600">Publiez une note depuis la section Mes notes.</p>
          </div>
        )}
        {publishedNotes.isSuccess && publishedNotes.data.items.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {publishedNotes.data.items.map((note, index) => {
              const cover = attachmentQueries[index]?.data?.find((attachment) =>
                attachment.mime_type.startsWith("image/"),
              );

              return (
                <li key={note.id}>
                  <article className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {cover ? (
                      <img
                        alt={`Image de couverture de ${note.title}`}
                        className="h-52 w-full object-cover"
                        src={cover.signed_url}
                      />
                    ) : (
                      <div
                        aria-label={`Aucune image pour ${note.title}`}
                        className="h-4 bg-brand-100"
                        role="img"
                      />
                    )}
                    <div className="p-5">
                      <h3 className="font-semibold text-slate-900">{note.title}</h3>
                      <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm text-slate-600">
                        {note.content || "Aucun contenu"}
                      </p>
                      <p className="mt-4 text-xs text-slate-500">
                        Publiée le{" "}
                        {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(note.updated_at))}
                      </p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
