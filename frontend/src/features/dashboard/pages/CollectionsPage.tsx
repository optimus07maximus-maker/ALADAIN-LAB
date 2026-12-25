import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderPlus, Pencil, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  createCollection,
  deleteCollection,
  getCollections,
  updateCollection,
  type Collection,
  type CollectionInput,
  type CollectionsQuery,
} from "../../../services/api/endpoints";
import { getApiErrorMessage } from "../../../services/api/errorMessage";

const pageSize = 10;

const collectionFormSchema = z.object({
  name: z.string().trim().min(1, "Le nom est obligatoire.").max(120, "120 caractères maximum."),
  description: z.string().max(5_000, "La description dépasse la taille autorisée."),
});

type CollectionFormValues = z.infer<typeof collectionFormSchema>;

export function CollectionsPage() {
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<CollectionsQuery["sort"]>("updated_at");
  const [order, setOrder] = useState<CollectionsQuery["order"]>("desc");
  const [page, setPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const form = useForm<CollectionFormValues>({
    resolver: zodResolver(collectionFormSchema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const query: CollectionsQuery = {
    page,
    pageSize,
    sort,
    order,
    ...(search ? { q: search } : {}),
  };

  const collectionsQuery = useQuery({
    queryKey: ["collections", query],
    queryFn: () => getCollections(query),
  });

  const saveMutation = useMutation({
    mutationFn: ({ collectionId, input }: { collectionId: string | null; input: CollectionInput }) =>
      collectionId ? updateCollection(collectionId, input) : createCollection(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["collections"] });
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      setEditorOpen(false);
      setFeedback(editingCollection ? "Collection modifiée." : "Collection créée.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCollection,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["collections"] });
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      setFeedback("Collection supprimée. Les notes associées ont été conservées.");
    },
  });

  function openCreateEditor() {
    setEditingCollection(null);
    setFeedback(null);
    saveMutation.reset();
    form.reset({ name: "", description: "" });
    setEditorOpen(true);
  }

  function openEditEditor(collection: Collection) {
    setEditingCollection(collection);
    setFeedback(null);
    saveMutation.reset();
    form.reset({
      name: collection.name,
      description: collection.description ?? "",
    });
    setEditorOpen(true);
  }

  function submitCollection(values: CollectionFormValues) {
    setFeedback(null);
    saveMutation.mutate({
      collectionId: editingCollection?.id ?? null,
      input: values,
    });
  }

  function confirmDelete(collection: Collection) {
    if (
      window.confirm(
        `Supprimer « ${collection.name} » ? Les notes associées seront conservées sans collection.`,
      )
    ) {
      setFeedback(null);
      deleteMutation.mutate(collection.id);
    }
  }

  const mutationError = saveMutation.error ?? deleteMutation.error;
  const totalPages = collectionsQuery.data
    ? Math.max(1, Math.ceil(collectionsQuery.data.pagination.total / pageSize))
    : 1;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Espace de travail</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Collections</h1>
          <p className="mt-2 text-sm text-slate-600">Regroupez vos notes sans les supprimer avec une collection.</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          type="button"
          onClick={openCreateEditor}
        >
          <FolderPlus aria-hidden="true" size={18} />
          Nouvelle collection
        </button>
      </header>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <label className="relative sm:col-span-2">
          <span className="sr-only">Rechercher des collections</span>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm"
            type="search"
            placeholder="Rechercher une collection…"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </label>
        <label className="text-sm text-slate-600">
          <span className="sr-only">Trier les collections</span>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            value={`${sort}:${order}`}
            onChange={(event) => {
              const [nextSort, nextOrder] = event.target.value.split(":");
              if (
                (nextSort === "created_at" || nextSort === "updated_at") &&
                (nextOrder === "asc" || nextOrder === "desc")
              ) {
                setSort(nextSort);
                setOrder(nextOrder);
                setPage(1);
              }
            }}
          >
            <option value="updated_at:desc">Modifiées récemment</option>
            <option value="updated_at:asc">Modifiées anciennement</option>
            <option value="created_at:desc">Créées récemment</option>
            <option value="created_at:asc">Créées anciennement</option>
          </select>
        </label>
      </div>

      {feedback && <p className="text-sm text-emerald-700" role="status">{feedback}</p>}
      {mutationError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {getApiErrorMessage(mutationError)}
        </p>
      )}
      {collectionsQuery.isPending && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">
          Chargement des collections…
        </p>
      )}
      {collectionsQuery.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6" role="alert">
          <p className="text-sm text-red-800">{getApiErrorMessage(collectionsQuery.error)}</p>
          <button
            className="mt-3 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-800"
            type="button"
            onClick={() => void collectionsQuery.refetch()}
          >
            Réessayer
          </button>
        </div>
      )}
      {collectionsQuery.isSuccess && collectionsQuery.data.items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">
            {search ? "Aucune collection ne correspond à cette recherche" : "Aucune collection pour le moment"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {search ? "Essayez un autre nom." : "Créez une collection puis associez-y vos notes."}
          </p>
        </div>
      )}
      {collectionsQuery.isSuccess && collectionsQuery.data.items.length > 0 && (
        <>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {collectionsQuery.data.items.map((collection) => (
              <li
                className="flex min-h-48 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                key={collection.id}
              >
                <h2 className="font-semibold text-slate-900">{collection.name}</h2>
                <p className="mt-2 flex-1 whitespace-pre-wrap text-sm text-slate-600">
                  {collection.description || "Aucune description"}
                </p>
                <p className="mt-4 text-xs text-slate-500">
                  Modifiée le {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(collection.updated_at))}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    type="button"
                    onClick={() => openEditEditor(collection)}
                    aria-label={`Modifier ${collection.name}`}
                  >
                    <Pencil aria-hidden="true" size={15} />
                    Modifier
                  </button>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => confirmDelete(collection)}
                    aria-label={`Supprimer ${collection.name}`}
                  >
                    <Trash2 aria-hidden="true" size={15} />
                    Supprimer
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <nav aria-label="Pagination des collections" className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              {collectionsQuery.data.pagination.total} collection(s) · page {page} sur {totalPages}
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
            aria-labelledby="collection-editor-title"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h2 className="text-xl font-semibold text-slate-900" id="collection-editor-title">
              {editingCollection ? "Modifier la collection" : "Créer une collection"}
            </h2>
            <form
              aria-label="Formulaire de collection"
              className="mt-5 space-y-4"
              onSubmit={form.handleSubmit((values) => {
                setFeedback(null);
                saveMutation.mutate({
                  collectionId: editingCollection?.id ?? null,
                  input: values,
                });
              })}
            >
              <label className="block text-sm font-medium text-slate-700">
                Nom
                <input
                  autoFocus
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  maxLength={120}
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <span className="mt-1 block text-sm text-red-700">{form.formState.errors.name.message}</span>
                )}
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Description
                <textarea
                  className="mt-1 min-h-28 w-full rounded-lg border border-slate-300 px-3 py-2"
                  maxLength={5_000}
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <span className="mt-1 block text-sm text-red-700">{form.formState.errors.description.message}</span>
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
                  {saveMutation.isPending
                    ? "Enregistrement…"
                    : editingCollection
                      ? "Enregistrer"
                      : "Créer la collection"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
