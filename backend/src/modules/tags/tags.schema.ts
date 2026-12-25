import { z } from "zod";

export const tagRecordSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  name: z.string(),
  created_at: z.string(),
});

export const listTagsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(50).optional(),
  order: z.enum(["asc", "desc"]).default("asc"),
});

export const createTagSchema = z.object({
  name: z.string().trim().min(1).max(50),
}).strict();

export const updateTagSchema = z.object({
  name: z.string().trim().min(1).max(50),
}).strict();

export const tagIdSchema = z.uuid();

export const replaceNoteTagsSchema = z.object({
  tag_ids: z.array(z.uuid()).max(50).refine(
    (tagIds) => new Set(tagIds).size === tagIds.length,
    "Tag IDs must be unique",
  ),
}).strict();

export type TagRecord = z.infer<typeof tagRecordSchema>;
export type ListTagsQuery = z.infer<typeof listTagsQuerySchema>;
export type CreateTagInput = z.infer<typeof createTagSchema>;
export type ReplaceNoteTagsInput = z.infer<typeof replaceNoteTagsSchema>;
