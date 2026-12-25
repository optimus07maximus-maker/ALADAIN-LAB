import { z } from "zod";

export const noteStatusSchema = z.enum(["draft", "published", "archived"]);

export const noteRecordSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  collection_id: z.uuid().nullable(),
  title: z.string(),
  content: z.string(),
  status: noteStatusSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export const listNotesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(200).optional(),
  status: noteStatusSchema.optional(),
  sort: z.enum(["created_at", "updated_at"]).default("updated_at"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const createNoteSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().max(100_000).optional(),
  collection_id: z.uuid().nullable().optional(),
}).strict();

export const updateNoteSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().max(100_000).optional(),
  status: noteStatusSchema.optional(),
  collection_id: z.uuid().nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "Au moins un champ de note doit être renseigné",
});

export const noteIdSchema = z.uuid();

export type NoteRecord = z.infer<typeof noteRecordSchema>;
export type NoteStatus = z.infer<typeof noteStatusSchema>;
export type ListNotesQuery = z.infer<typeof listNotesQuerySchema>;
export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
