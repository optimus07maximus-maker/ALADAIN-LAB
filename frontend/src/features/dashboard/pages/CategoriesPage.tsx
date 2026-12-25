import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCurrentUser,
  updateCategory,
  type CategoriesQuery,
  type Category,
  type CategoryInput,
} from "../../../services/api/endpoints";
import { getApiErrorMessage } from "../../../services/api/errorMessage";

const pageSize = 20;

const categoryFormSchema = z.object({
  name: z.string().trim().min(1, "Le nom est obligatoire.").max(120, "120 caractères maximum."),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilisez des minuscules, chiffres et tirets."),
  description: z.string().max(5_000, "La description dépasse la taille autorisée."),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export function CategoriesPage() {
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: "", slug: "", description: "" },
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const query: CategoriesQuery = {
    page,
    pageSize,
    order: "asc",
    ...(search ? { q: search } : {}),
  };
  const categoriesQuery = useQuery({
    queryKey: ["categories", query],
    queryFn: () => getCategories(query),
  });
  const currentUserQuery = useQuery({
    queryKey: ["users", "me"],
    queryFn: getCurrentUser,
  });
  const isAdmin = currentUserQuery.data?.roles.includes("admin") ?? false;

  const saveMutation = useMutation({
    mutationFn: ({ categoryId, input }: { categoryId: string | null; input: CategoryInput }) =>
      categoryId ? updateCategory(categoryId, input) : createCategory(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      setEditorOpen(false);
      setFeedback(editingCategory ? "Catégorie modifiée." : "Catégorie créée.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => deleteCategory(categoryId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["categories"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      setFeedback("Catégorie supprimée. Les produits associés ont été conservés sans catégorie.");
    },
  });

  function openCreateEditor() {
    setEditingCategory(null);
    setFeedback(null);
    saveMutation.reset();
    form.reset({ name: "", slug: "", description: "" });
    setEditorOpen(true);
  }

  function openEditEditor(category: Category) {
    setEditingCategory(category);
    setFeedback(null);
    saveMutation.reset();
    form.reset({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
    });
    setEditorOpen(true);
  }

  function submitCategory(values: CategoryFormValues) {
    setFeedback(null);
    saveMutation.mutate({
      categoryId: editingCategory?.id ?? null,
      input: {
        ...values,
        description: values.description || null,
      },
    });
  }

  function confirmDelete(category: Category) {
    if (window.confirm(`Supprimer « ${category.name} » ? Les produits associés seront conservés sans catégorie.`)) {
      setFeedback(null);
      deleteMutation.mutate(category.id);
    }
  }

  const totalPages = categoriesQuery.data
    ? Math.max(1, Math.ceil(categoriesQuery.data.pagination.total / pageSize))
    : 1;
  const mutationError = saveMutation.error ?? deleteMutation.error;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Catalogue</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Catégories</h1>
          <p className="mt-2 text-sm text-slate-600">
            Référentiel partagé ; seuls les administrateurs peuvent le modifier.
          </p>
        </div>
        {isAdmin && (
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            type="button"
            onClick={openCreateEditor}
          >
            <Plus aria-hidden="true" size={18} />
            Nouvelle catégorie
          </button>
        )}
      </header>

      <label className="relative block max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <span className="sr-only">Rechercher des catégories</span>
        <Search aria-hidden="true" className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm"
          type="search"
          placeholder="Rechercher une catégorie…"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </label>

      {currentUserQuery.isError && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800" role="status">
          Vos permissions n’ont pas pu être vérifiées. Les actions d’administration restent masquées.
        </p>
      )}
      {feedback && <p className="text-sm text-emerald-700" role="status">{feedback}</p>}
      {mutationError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {getApiErrorMessage(mutationError)}
        </p>
      )}
      {categoriesQuery.isPending && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">
          Chargement des catégories…
        </p>
      )}
      {categoriesQuery.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6" role="alert">
          <p className="text-sm text-red-800">{getApiErrorMessage(categoriesQuery.error)}</p>
          <button
            className="mt-3 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-800"
            type="button"
            onClick={() => void categoriesQuery.refetch()}
          >
            Réessayer
          </button>
        </div>
      )}
      {categoriesQuery.isSuccess && categoriesQuery.data.items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">
            {search ? "Aucune catégorie ne correspond à cette recherche" : "Aucune catégorie disponible"}
          </h2>
          {search && <p className="mt-2 text-sm text-slate-600">Modifiez la recherche.</p>}
        </div>
      )}
      {categoriesQuery.isSuccess && categoriesQuery.data.items.length > 0 && (
        <>
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {categoriesQuery.data.items.map((category) => (
              <li className="flex flex-wrap items-center justify-between gap-4 p-5" key={category.id}>
                <div>
                  <h2 className="font-semibold text-slate-900">{category.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{category.description || "Aucune description"}</p>
                  <p className="mt-2 font-mono text-xs text-slate-500">{category.slug}</p>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    <button
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      type="button"
                      onClick={() => openEditEditor(category)}
                      aria-label={`Modifier ${category.name}`}
                    >
                      <Pencil aria-hidden="true" size={15} />
                      Modifier
                    </button>
                    <button
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => confirmDelete(category)}
                      aria-label={`Supprimer ${category.name}`}
                    >
                      <Trash2 aria-hidden="true" size={15} />
                      Supprimer
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>

          <nav aria-label="Pagination des catégories" className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              {categoriesQuery.data.pagination.total} catégorie(s) · page {page} sur {totalPages}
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

      {editorOpen && isAdmin && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditorOpen(false);
          }}
        >
          <section
            aria-labelledby="category-editor-title"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h2 className="text-xl font-semibold text-slate-900" id="category-editor-title">
              {editingCategory ? "Modifier la catégorie" : "Créer une catégorie"}
            </h2>
            <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(submitCategory)}>
              <label className="block text-sm font-medium text-slate-700">
                Nom
                <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" maxLength={120} {...form.register("name")} />
                {form.formState.errors.name && <span className="mt-1 block text-sm text-red-700">{form.formState.errors.name.message}</span>}
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Slug
                <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" {...form.register("slug")} />
                {form.formState.errors.slug && <span className="mt-1 block text-sm text-red-700">{form.formState.errors.slug.message}</span>}
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Description
                <textarea className="mt-1 min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2" maxLength={5_000} {...form.register("description")} />
                {form.formState.errors.description && <span className="mt-1 block text-sm text-red-700">{form.formState.errors.description.message}</span>}
              </label>
              {saveMutation.error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                  {getApiErrorMessage(saveMutation.error)}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700" type="button" onClick={() => setEditorOpen(false)}>
                  Annuler
                </button>
                <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Enregistrement…" : editingCategory ? "Enregistrer" : "Créer la catégorie"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
