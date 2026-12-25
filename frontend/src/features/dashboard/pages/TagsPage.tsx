import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  createTag,
  deleteTag,
  getTags,
  updateTag,
  type Tag,
  type TagInput,
  type TagsQuery,
} from "../../../services/api/endpoints";
import { getApiErrorMessage } from "../../../services/api/errorMessage";

const pageSize = 20;

const tagFormSchema = z.object({
  name: z.string().trim().min(1, "Le nom est obligatoire.").max(50, "50 caractères maximum."),
});

type TagFormValues = z.infer<typeof tagFormSchema>;

export function TagsPage() {
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const form = useForm<TagFormValues>({
    resolver: zodResolver(tagFormSchema),
    defaultValues: { name: "" },
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const query: TagsQuery = {
    page,
    pageSize,
    order: "asc",
    ...(search ? { q: search } : {}),
  };
  const tagsQuery = useQuery({
    queryKey: ["tags", query],
    queryFn: () => getTags(query),
  });

  const saveMutation = useMutation({
    mutationFn: ({ tagId, input }: { tagId: string | null; input: TagInput }) =>
      tagId ? updateTag(tagId, input) : createTag(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tags"] });
      await queryClient.invalidateQueries({ queryKey: ["note-tags"] });
      setEditorOpen(false);
      setFeedback(editingTag ? "Tag modifié." : "Tag créé.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (tagId: string) => deleteTag(tagId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tags"] });
      await queryClient.invalidateQueries({ queryKey: ["note-tags"] });
      setFeedback("Tag supprimé. Il a aussi été retiré des notes associées.");
    },
  });

  function openCreateEditor() {
    setEditingTag(null);
    setFeedback(null);
    saveMutation.reset();
    form.reset({ name: "" });
    setEditorOpen(true);
  }

  function openEditEditor(tag: Tag) {
    setEditingTag(tag);
    setFeedback(null);
    saveMutation.reset();
    form.reset({ name: tag.name });
    setEditorOpen(true);
  }

  function submitTag(values: TagFormValues) {
    setFeedback(null);
    saveMutation.mutate({
      tagId: editingTag?.id ?? null,
      input: values,
    });
  }

  function confirmDelete(tag: Tag) {
    if (window.confirm(`Supprimer le tag « ${tag.name} » ? Il sera retiré des notes associées.`)) {
      setFeedback(null);
      deleteMutation.mutate(tag.id);
    }
  }

  const totalPages = tagsQuery.data
    ? Math.max(1, Math.ceil(tagsQuery.data.pagination.total / pageSize))
    : 1;
  const mutationError = saveMutation.error ?? deleteMutation.error;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Espace de travail</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Tags</h1>
          <p className="mt-2 text-sm text-slate-600">Créez des tags et associez-les à vos notes.</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          type="button"
          onClick={openCreateEditor}
        >
          <Plus aria-hidden="true" size={18} />
          Nouveau tag
        </button>
      </header>

      <label className="relative block max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <span className="sr-only">Rechercher des tags</span>
        <Search aria-hidden="true" className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm"
          type="search"
          placeholder="Rechercher un tag…"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </label>

      {feedback && <p className="text-sm text-emerald-700" role="status">{feedback}</p>}
      {mutationError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {getApiErrorMessage(mutationError)}
        </p>
      )}
      {tagsQuery.isPending && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">
          Chargement des tags…
        </p>
      )}
      {tagsQuery.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6" role="alert">
          <p className="text-sm text-red-800">{getApiErrorMessage(tagsQuery.error)}</p>
          <button
            className="mt-3 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-800"
            type="button"
            onClick={() => void tagsQuery.refetch()}
          >
            Réessayer
          </button>
        </div>
      )}
      {tagsQuery.isSuccess && tagsQuery.data.items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">
            {search ? "Aucun tag ne correspond à cette recherche" : "Aucun tag pour le moment"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {search ? "Modifiez la recherche." : "Créez un tag puis associez-le à une note."}
          </p>
        </div>
      )}
      {tagsQuery.isSuccess && tagsQuery.data.items.length > 0 && (
        <>
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {tagsQuery.data.items.map((tag) => (
              <li className="flex flex-wrap items-center justify-between gap-3 p-4" key={tag.id}>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
                  {tag.name}
                </span>
                <div className="flex gap-2">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    type="button"
                    onClick={() => openEditEditor(tag)}
                    aria-label={`Modifier ${tag.name}`}
                  >
                    <Pencil aria-hidden="true" size={15} />
                    Modifier
                  </button>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => confirmDelete(tag)}
                    aria-label={`Supprimer ${tag.name}`}
                  >
                    <Trash2 aria-hidden="true" size={15} />
                    Supprimer
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <nav aria-label="Pagination des tags" className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              {tagsQuery.data.pagination.total} tag(s) · page {page} sur {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Précédent
              </button>
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Suivant
              </button>
            </div>
          </nav>
        </>
      )}

      {editorOpen && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditorOpen(false);
          }}
        >
          <section
            aria-labelledby="tag-editor-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h2 className="text-xl font-semibold text-slate-900" id="tag-editor-title">
              {editingTag ? "Modifier le tag" : "Créer un tag"}
            </h2>
            <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(submitTag)}>
              <label className="block text-sm font-medium text-slate-700">
                Nom
                <input
                  autoFocus
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  maxLength={50}
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <span className="mt-1 block text-sm text-red-700">{form.formState.errors.name.message}</span>
                )}
              </label>
              {saveMutation.error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                  {getApiErrorMessage(saveMutation.error)}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <button
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                  type="button"
                  onClick={() => setEditorOpen(false)}
                >
                  Annuler
                </button>
                <button
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  type="submit"
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending ? "Enregistrement…" : editingTag ? "Enregistrer" : "Créer le tag"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
