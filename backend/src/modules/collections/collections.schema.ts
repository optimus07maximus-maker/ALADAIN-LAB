import { z } from "zod";

export const collectionRecordSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const listCollectionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(200).optional(),
  sort: z.enum(["created_at", "updated_at"]).default("updated_at"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const createCollectionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(5_000).optional(),
}).strict();

export const updateCollectionSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().max(5_000).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "Au moins un champ de collection doit être renseigné",
});

export const collectionIdSchema = z.uuid();

export type CollectionRecord = z.infer<typeof collectionRecordSchema>;
export type ListCollectionsQuery = z.infer<typeof listCollectionsQuerySchema>;
export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
