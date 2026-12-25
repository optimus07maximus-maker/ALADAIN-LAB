import { apiClient } from "./client";

export type NoteStatus = "draft" | "published" | "archived";

export type Note = {
  id: string;
  user_id: string;
  collection_id: string | null;
  title: string;
  content: string;
  status: NoteStatus;
  created_at: string;
  updated_at: string;
};

export type NoteAttachment = {
  id: string;
  user_id: string;
  note_id: string;
  file_name: string;
  file_path: string;
  mime_type: string;
  file_size: number;
  created_at: string;
  signed_url: string;
  expires_at: string;
};

export type NotesQuery = {
  page: number;
  pageSize: number;
  q?: string;
  status?: NoteStatus;
  sort: "created_at" | "updated_at";
  order: "asc" | "desc";
};

export type NotesPage = {
  items: Note[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export type NoteInput = {
  title: string;
  content?: string;
  collection_id?: string | null;
};

export type NoteUpdate = Partial<NoteInput> & {
  status?: NoteStatus;
};

export type Tag = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
};

export type TagsQuery = {
  page: number;
  pageSize: number;
  q?: string;
  order: "asc" | "desc";
};

export type TagsPage = {
  items: Tag[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export type TagInput = {
  name: string;
};

export type UserProfile = {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
};

export type UserRole = "user" | "moderator" | "admin";

export type CurrentUser = {
  profile: UserProfile;
  roles: UserRole[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type CategoriesQuery = {
  page: number;
  pageSize: number;
  q?: string;
  order: "asc" | "desc";
};

export type CategoriesPage = {
  items: Category[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export type CategoryInput = {
  name: string;
  slug: string;
  description?: string | null;
};

export type Collection = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type CollectionsQuery = {
  page: number;
  pageSize: number;
  q?: string;
  sort: "created_at" | "updated_at";
  order: "asc" | "desc";
};

export type CollectionsPage = {
  items: Collection[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export type CollectionInput = {
  name: string;
  description?: string;
};

export type CollectionUpdate = Partial<CollectionInput>;

export type HealthResponse = {
  status: "ok";
  service: "aladain-lab-api";
  timestamp: string;
};

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await apiClient.get<HealthResponse>("/health");
  return data;
}

export async function getNotes(query: NotesQuery): Promise<NotesPage> {
  const { data } = await apiClient.get<{ data: NotesPage }>("/notes", { params: query });
  return data.data;
}

export async function createNote(input: NoteInput): Promise<Note> {
  const { data } = await apiClient.post<{ data: { note: Note } }>("/notes", input);
  return data.data.note;
}

export async function updateNote(noteId: string, input: NoteUpdate): Promise<Note> {
  const { data } = await apiClient.patch<{ data: { note: Note } }>(`/notes/${noteId}`, input);
  return data.data.note;
}

export async function deleteNote(noteId: string): Promise<void> {
  await apiClient.delete(`/notes/${noteId}`);
}

export async function getNoteAttachments(noteId: string): Promise<NoteAttachment[]> {
  const { data } = await apiClient.get<{ data: { attachments: NoteAttachment[] } }>(
    `/notes/${noteId}/attachments`,
  );
  return data.data.attachments;
}

export async function uploadNoteAttachment(noteId: string, file: File): Promise<NoteAttachment> {
  const { data } = await apiClient.post<{ data: { attachment: NoteAttachment } }>(
    `/notes/${noteId}/attachments`,
    file,
    {
      params: { name: file.name },
      headers: { "Content-Type": file.type },
    },
  );
  return data.data.attachment;
}

export async function getTags(query: TagsQuery): Promise<TagsPage> {
  const { data } = await apiClient.get<{ data: TagsPage }>("/tags", { params: query });
  return data.data;
}

export async function getAllTags(): Promise<Tag[]> {
  const pageSize = 100;
  const query = { page: 1, pageSize, order: "asc" } satisfies TagsQuery;
  const firstPage = await getTags(query);
  const tags = [...firstPage.items];
  const pageCount = Math.ceil(firstPage.pagination.total / pageSize);

  for (let page = 2; page <= pageCount; page += 1) {
    const result = await getTags({ ...query, page });
    tags.push(...result.items);
  }

  return tags;
}

export async function createTag(input: TagInput): Promise<Tag> {
  const { data } = await apiClient.post<{ data: { tag: Tag } }>("/tags", input);
  return data.data.tag;
}

export async function updateTag(tagId: string, input: TagInput): Promise<Tag> {
  const { data } = await apiClient.patch<{ data: { tag: Tag } }>(`/tags/${tagId}`, input);
  return data.data.tag;
}

export async function deleteTag(tagId: string): Promise<void> {
  await apiClient.delete(`/tags/${tagId}`);
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const { data } = await apiClient.get<{ data: CurrentUser }>("/users/me");
  return data.data;
}

export async function getCategories(query: CategoriesQuery): Promise<CategoriesPage> {
  const { data } = await apiClient.get<{ data: CategoriesPage }>("/categories", { params: query });
  return data.data;
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const { data } = await apiClient.post<{ data: { category: Category } }>("/categories", input);
  return data.data.category;
}

export async function updateCategory(
  categoryId: string,
  input: Partial<CategoryInput>,
): Promise<Category> {
  const { data } = await apiClient.patch<{ data: { category: Category } }>(
    `/categories/${categoryId}`,
    input,
  );
  return data.data.category;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await apiClient.delete(`/categories/${categoryId}`);
}

export async function getNoteTags(noteId: string): Promise<Tag[]> {
  const { data } = await apiClient.get<{ data: { tags: Tag[] } }>(`/notes/${noteId}/tags`);
  return data.data.tags;
}

export async function replaceNoteTags(noteId: string, tagIds: string[]): Promise<Tag[]> {
  const { data } = await apiClient.put<{ data: { tags: Tag[] } }>(
    `/notes/${noteId}/tags`,
    { tag_ids: tagIds },
  );
  return data.data.tags;
}

export async function getCollections(query: CollectionsQuery): Promise<CollectionsPage> {
  const { data } = await apiClient.get<{ data: CollectionsPage }>("/collections", { params: query });
  return data.data;
}

export async function getAllCollections(): Promise<Collection[]> {
  const pageSize = 100;
  const query = {
    page: 1,
    pageSize,
    sort: "updated_at",
    order: "desc",
  } satisfies CollectionsQuery;
  const firstPage = await getCollections(query);
  const collections = [...firstPage.items];
  const pageCount = Math.ceil(firstPage.pagination.total / pageSize);

  for (let page = 2; page <= pageCount; page += 1) {
    const result = await getCollections({ ...query, page });
    collections.push(...result.items);
  }

  return collections;
}

export async function createCollection(input: CollectionInput): Promise<Collection> {
  const { data } = await apiClient.post<{ data: { collection: Collection } }>("/collections", input);
  return data.data.collection;
}

export async function updateCollection(
  collectionId: string,
  input: CollectionUpdate,
): Promise<Collection> {
  const { data } = await apiClient.patch<{ data: { collection: Collection } }>(
    `/collections/${collectionId}`,
    input,
  );
  return data.data.collection;
}

export async function deleteCollection(collectionId: string): Promise<void> {
  await apiClient.delete(`/collections/${collectionId}`);
}
