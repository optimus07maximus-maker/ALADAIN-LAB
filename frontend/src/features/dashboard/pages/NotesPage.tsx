import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, FilePlus2, Pencil, RotateCcw, Search, Send, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import {
  createNote,
  deleteNote,
  getAllCollections,
  getAllTags,
  getNotes,
  getNoteTags,
  replaceNoteTags,
  updateNote,
  type Note,
  type NoteInput,
  type NoteStatus,
  type NotesQuery,
  type NoteUpdate,
} from "../../../services/api/endpoints";
import { getApiErrorMessage } from "../../../services/api/errorMessage";
import { NoteAttachmentsPanel } from "./NoteAttachmentsPanel";

const pageSize = 10;

const noteFormSchema = z.object({
  title: z.string().trim().min(1, "Le titre est obligatoire.").max(200, "200 caractères maximum."),
  content: z.string().max(100_000, "Le contenu dépasse la taille autorisée."),
  collection_id: z.string(),
  tag_ids: z.array(z.uuid()),
});

type NoteFormValues = z.infer<typeof noteFormSchema>;

export function NotesPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("q") ?? "";
  const [searchText, setSearchText] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch.trim());
  const [status, setStatus] = useState<NoteStatus | "">("");
  const [sort, setSort] = useState<NotesQuery["sort"]>("updated_at");
  const [order, setOrder] = useState<NotesQuery["order"]>("desc");
  const [page, setPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const form = useForm<NoteFormValues>({
    resolver: zodResolver(noteFormSchema),
    defaultValues: { title: "", content: "", collection_id: "", tag_ids: [] },
  });

  useEffect(() => {
    const query = searchParams.get("q") ?? "";
    setSearchText(query);
    setSearch(query.trim());
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextSearch = searchText.trim();
      setSearch(nextSearch);
      setPage(1);
      if (nextSearch !== (searchParams.get("q") ?? "")) {
        const nextParams = new URLSearchParams(searchParams);
        if (nextSearch) nextParams.set("q", nextSearch);
        else nextParams.delete("q");
        setSearchParams(nextParams, { replace: true });
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchParams, searchText, setSearchParams]);

  const query: NotesQuery = {
    page,
    pageSize,
    sort,
    order,
    ...(search ? { q: search } : {}),
    ...(status ? { status } : {}),
  };

  const notesQuery = useQuery({
    queryKey: ["notes", query],
    queryFn: () => getNotes(query),
  });

  const collectionsQuery = useQuery({
    queryKey: ["collections", "all"],
    queryFn: getAllCollections,
  });

  const tagsQuery = useQuery({
    queryKey: ["tags", "all"],
    queryFn: getAllTags,
  });

  const noteTagsQuery = useQuery({
    queryKey: ["note-tags", editingNote?.id],
    queryFn: () => {
      if (!editingNote) throw new Error("A note must be selected to load its tags");
      return getNoteTags(editingNote.id);
    },
    enabled: editorOpen && editingNote !== null,
  });

  useEffect(() => {
    if (editingNote && noteTagsQuery.data) {
      form.setValue("tag_ids", noteTagsQuery.data.map((tag) => tag.id));
    }
  }, [editingNote, form, noteTagsQuery.data]);

  const saveMutation = useMutation({
    mutationFn: async ({
      noteId,
      input,
      tagIds,
    }: {
      noteId: string | null;
      input: NoteInput;
      tagIds: string[];
    }) => {
      const savedNote = noteId
        ? await updateNote(noteId, input)
        : await createNote(input);
      await replaceNoteTags(savedNote.id, tagIds);
      return savedNote;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      await queryClient.invalidateQueries({ queryKey: ["note-tags"] });
      setEditorOpen(false);
      setFeedback(editingNote ? "Note modifiée." : "Note créée.");
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ noteId, nextStatus }: { noteId: string; nextStatus: NoteStatus }) =>
      updateNote(noteId, { status: nextStatus }),
    onSuccess: async (_note, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      const messages: Record<NoteStatus, string> = {
        draft: "Note remise en brouillon.",
        published: "Note publiée dans la vue d’ensemble.",
        archived: "Note archivée.",
      };
      setFeedback(messages[variables.nextStatus]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      setFeedback("Note supprimée.");
    },
  });

  function openCreateEditor() {
    setEditingNote(null);
    setFeedback(null);
    saveMutation.reset();
    form.reset({ title: "", content: "", collection_id: "", tag_ids: [] });
    setEditorOpen(true);
  }

  function openEditEditor(note: Note) {
    setEditingNote(note);
    setFeedback(null);
    saveMutation.reset();
    form.reset({
      title: note.title,
      content: note.content,
      collection_id: note.collection_id ?? "",
      tag_ids: [],
    });
    setEditorOpen(true);
  }

  function submitNote(values: NoteFormValues) {
    setFeedback(null);
    saveMutation.mutate({
      noteId: editingNote?.id ?? null,
      input: {
        title: values.title,
        content: values.content,
        collection_id: values.collection_id || null,
      },
      tagIds: values.tag_ids,
    });
  }

  function confirmDelete(note: Note) {
    if (window.confirm(`Supprimer « ${note.title} » définitivement ?`)) {
      setFeedback(null);
      deleteMutation.mutate(note.id);
    }
  }

  function handleFilterChange<T extends string>(
    setter: (value: T) => void,
    value: T,
  ) {
    setter(value);
    setPage(1);
  }

  const mutationError = statusMutation.error ?? deleteMutation.error;
  const selectedTagIds = form.watch("tag_ids");
  const totalPages = notesQuery.data
    ? Math.max(1, Math.ceil(notesQuery.data.pagination.total / pageSize))
    : 1;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Espace de travail</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Mes notes</h1>
          <p className="mt-2 text-sm text-slate-600">Créez et organisez vos notes personnelles.</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          type="button"
          onClick={openCreateEditor}
        >
          <FilePlus2 aria-hidden="true" size={18} />
          Nouvelle note
        </button>
      </header>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2">
          <span className="sr-only">Rechercher dans les titres</span>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm"
            type="search"
            placeholder="Rechercher une note…"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </label>
        <label className="text-sm text-slate-600">
          <span className="sr-only">Filtrer par statut</span>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            value={status}
            onChange={(event) => {
              const nextStatus = event.target.value;
              if (nextStatus === "" || nextStatus === "draft" || nextStatus === "published" || nextStatus === "archived") {
                handleFilterChange(setStatus, nextStatus);
              }
            }}
          >
            <option value="">Tous les statuts</option>
            <option value="draft">Brouillons</option>
            <option value="published">Publiées</option>
            <option value="archived">Archivées</option>
          </select>
        </label>
        <label className="text-sm text-slate-600">
          <span className="sr-only">Trier les notes</span>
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
      {notesQuery.isPending && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">
          Chargement des notes…
        </p>
      )}
      {notesQuery.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6" role="alert">
          <p className="text-sm text-red-800">{getApiErrorMessage(notesQuery.error)}</p>
          <button
            className="mt-3 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-800"
            type="button"
            onClick={() => void notesQuery.refetch()}
          >
            Réessayer
          </button>
        </div>
      )}
      {notesQuery.isSuccess && notesQuery.data.items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">
            {search || status ? "Aucune note ne correspond à ces filtres" : "Aucune note pour le moment"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {search || status ? "Modifiez la recherche ou les filtres." : "Créez une note pour commencer."}
          </p>
        </div>
      )}
      {notesQuery.isSuccess && notesQuery.data.items.length > 0 && (
        <>
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {notesQuery.data.items.map((note) => (
              <li className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between" key={note.id}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-semibold text-slate-900">{note.title}</h2>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      {note.status === "draft" ? "Brouillon" : note.status === "published" ? "Publiée" : "Archivée"}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm text-slate-600">
                    {note.content || "Aucun contenu"}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Modifiée le {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(note.updated_at))}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    type="button"
                    onClick={() => openEditEditor(note)}
                    aria-label={`Modifier ${note.title}`}
                  >
                    <Pencil aria-hidden="true" size={15} />
                    Modifier
                  </button>
                  {note.status !== "archived" && (
                    <button
                      className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 px-3 py-2 text-sm text-brand-700 hover:bg-brand-50 disabled:opacity-50"
                      type="button"
                      disabled={statusMutation.isPending}
                      aria-label={`${note.status === "published" ? "Dépublier" : "Publier"} ${note.title}`}
                      onClick={() => {
                        setFeedback(null);
                        statusMutation.mutate({
                          noteId: note.id,
                          nextStatus: note.status === "published" ? "draft" : "published",
                        });
                      }}
                    >
                      <Send aria-hidden="true" size={15} />
                      {note.status === "published" ? "Dépublier" : "Publier"}
                    </button>
                  )}
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    type="button"
                    disabled={statusMutation.isPending}
                    onClick={() => {
                      setFeedback(null);
                      statusMutation.mutate({
                        noteId: note.id,
                        nextStatus: note.status === "archived" ? "draft" : "archived",
                      });
                    }}
                  >
                    {note.status === "archived" ? (
                      <RotateCcw aria-hidden="true" size={15} />
                    ) : (
                      <Archive aria-hidden="true" size={15} />
                    )}
                    {note.status === "archived" ? "Restaurer" : "Archiver"}
                  </button>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => confirmDelete(note)}
                    aria-label={`Supprimer ${note.title}`}
                  >
                    <Trash2 aria-hidden="true" size={15} />
                    Supprimer
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <nav aria-label="Pagination des notes" className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              {notesQuery.data.pagination.total} note(s) · page {page} sur {totalPages}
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
            aria-labelledby="note-editor-title"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
          >
            <h2 className="text-xl font-semibold text-slate-900" id="note-editor-title">
              {editingNote ? "Modifier la note" : "Créer une note"}
            </h2>
            <form
              aria-label="Formulaire de note"
              className="mt-5 space-y-4"
              onSubmit={form.handleSubmit(submitNote)}
            >
              <label className="block text-sm font-medium text-slate-700">
                Titre
                <input
                  autoFocus
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  maxLength={200}
                  {...form.register("title")}
                />
                {form.formState.errors.title && (
                  <span className="mt-1 block text-sm text-red-700">{form.formState.errors.title.message}</span>
                )}
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Contenu
                <textarea
                  className="mt-1 min-h-40 w-full rounded-lg border border-slate-300 px-3 py-2"
                  maxLength={100_000}
                  {...form.register("content")}
                />
                {form.formState.errors.content && (
                  <span className="mt-1 block text-sm text-red-700">{form.formState.errors.content.message}</span>
                )}
              </label>
              {!editingNote && (
                <p className="text-sm text-slate-500">
                  Enregistrez d’abord la note, puis ouvrez sa modification pour ajouter des fichiers.
                </p>
              )}
              <label className="block text-sm font-medium text-slate-700">
                Collection
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  disabled={collectionsQuery.isPending || collectionsQuery.isError}
                  {...form.register("collection_id")}
                >
                  <option value="">Aucune collection</option>
                  {collectionsQuery.data?.map((collection) => (
                    <option key={collection.id} value={collection.id}>{collection.name}</option>
                  ))}
                </select>
                {collectionsQuery.isError && (
                  <div className="mt-1 text-sm text-red-700" role="alert">
                    <p>
                      Les collections n’ont pas pu être chargées : {getApiErrorMessage(collectionsQuery.error)}
                    </p>
                    <button
                      className="mt-1 font-medium underline"
                      onClick={() => void collectionsQuery.refetch()}
                      type="button"
                    >
                      Réessayer
                    </button>
                  </div>
                )}
              </label>
              {collectionsQuery.isPending && (
                <p className="text-sm text-slate-500" role="status">Chargement des collections…</p>
              )}
              <fieldset className="rounded-lg border border-slate-200 p-3">
                <legend className="px-1 text-sm font-medium text-slate-700">Tags</legend>
                {tagsQuery.isPending && (
                  <p className="text-sm text-slate-500" role="status">Chargement des tags…</p>
                )}
                {tagsQuery.isError && (
                  <div className="text-sm text-red-700" role="alert">
                    <p>Les tags n’ont pas pu être chargés : {getApiErrorMessage(tagsQuery.error)}</p>
                    <button
                      className="mt-1 font-medium underline"
                      onClick={() => void tagsQuery.refetch()}
                      type="button"
                    >
                      Réessayer
                    </button>
                  </div>
                )}
                {noteTagsQuery.isPending && editingNote && (
                  <p className="text-sm text-slate-500" role="status">Chargement des tags associés…</p>
                )}
                {noteTagsQuery.isError && (
                  <div className="text-sm text-red-700" role="alert">
                    <p>Les tags associés n’ont pas pu être chargés : {getApiErrorMessage(noteTagsQuery.error)}</p>
                    <button
                      className="mt-1 font-medium underline"
                      onClick={() => void noteTagsQuery.refetch()}
                      type="button"
                    >
                      Réessayer
                    </button>
                  </div>
                )}
                {tagsQuery.isSuccess && tagsQuery.data.length === 0 && (
                  <p className="text-sm text-slate-600">Aucun tag disponible.</p>
                )}
                {tagsQuery.isSuccess && tagsQuery.data.length > 0 && (
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {tagsQuery.data.map((tag) => (
                      <label className="inline-flex items-center gap-2 text-sm text-slate-700" key={tag.id}>
                        <input
                          checked={selectedTagIds.includes(tag.id)}
                          onChange={(event) => {
                            const nextTagIds = event.target.checked
                              ? [...selectedTagIds, tag.id]
                              : selectedTagIds.filter((tagId) => tagId !== tag.id);
                            form.setValue("tag_ids", nextTagIds, { shouldDirty: true });
                          }}
                          type="checkbox"
                        />
                        {tag.name}
                      </label>
                    ))}
                  </div>
                )}
                <Link className="mt-2 inline-block text-sm text-brand-700 hover:underline" to="/dashboard/tags">
                  Gérer les tags
                </Link>
              </fieldset>
              {editingNote && <NoteAttachmentsPanel noteId={editingNote.id} />}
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
                  disabled={
                    saveMutation.isPending ||
                    collectionsQuery.isPending ||
                    collectionsQuery.isError ||
                    tagsQuery.isPending ||
                    tagsQuery.isError ||
                    (editingNote !== null && noteTagsQuery.isPending) ||
                    noteTagsQuery.isError
                  }
                >
                  {saveMutation.isPending ? "Enregistrement…" : editingNote ? "Enregistrer" : "Créer la note"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
