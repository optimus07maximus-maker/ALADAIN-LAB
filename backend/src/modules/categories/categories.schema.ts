import { z } from "zod";

export const categoryRecordSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const listCategoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  order: z.enum(["asc", "desc"]).default("asc"),
});

const categoryFields = {
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(5_000).nullable().optional(),
};

export const createCategorySchema = z.object(categoryFields).strict();
export const updateCategorySchema = createCategorySchema.partial().strict().refine(
  (value) => Object.keys(value).length > 0,
  "At least one category field must be provided",
);
export const categoryIdSchema = z.uuid();

export type CategoryRecord = z.infer<typeof categoryRecordSchema>;
export type ListCategoriesQuery = z.infer<typeof listCategoriesQuerySchema>;
export type CategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
