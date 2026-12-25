import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  categoryRecordSchema,
  type CategoryInput,
  type CategoryRecord,
  type ListCategoriesQuery,
  type UpdateCategoryInput,
} from "./categories.schema.js";

export type CategoryListResult = {
  items: CategoryRecord[];
  total: number;
};

function databaseUnavailable(): never {
  throw new AppError(503, "CATEGORIES_DATABASE_UNAVAILABLE", "Categories could not be accessed");
}

function parseCategory(value: unknown): CategoryRecord {
  const parsed = categoryRecordSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(500, "INVALID_CATEGORY_RECORD", "The database returned an invalid category");
  }
  return parsed.data;
}

function throwCategoryWriteError(error: { code?: string } | null): never {
  if (error?.code === "23505") {
    throw new AppError(409, "CATEGORY_SLUG_TAKEN", "A category with this slug already exists");
  }
  return databaseUnavailable();
}

export class CategoriesRepository {
  async list(client: SupabaseClient, query: ListCategoriesQuery): Promise<CategoryListResult> {
    let request = client
      .from("categories")
      .select("id,name,slug,description,created_at,updated_at", { count: "exact" });

    if (query.q) request = request.ilike("name", `%${query.q}%`);

    const from = (query.page - 1) * query.pageSize;
    const { data, error, count } = await request
      .order("name", { ascending: query.order === "asc" })
      .range(from, from + query.pageSize - 1);

    if (error || !data || count === null) databaseUnavailable();
    return { items: data.map(parseCategory), total: count };
  }

  async findById(client: SupabaseClient, categoryId: string): Promise<CategoryRecord | null> {
    const { data, error } = await client
      .from("categories")
      .select("id,name,slug,description,created_at,updated_at")
      .eq("id", categoryId)
      .maybeSingle();

    if (error) databaseUnavailable();
    return data ? parseCategory(data) : null;
  }

  async create(client: SupabaseClient, input: CategoryInput): Promise<CategoryRecord> {
    const { data, error } = await client
      .from("categories")
      .insert({
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
      })
      .select("id,name,slug,description,created_at,updated_at")
      .single();

    if (error || !data) return throwCategoryWriteError(error);
    return parseCategory(data);
  }

  async update(
    client: SupabaseClient,
    categoryId: string,
    input: UpdateCategoryInput,
  ): Promise<CategoryRecord | null> {
    const { data, error } = await client
      .from("categories")
      .update(input)
      .eq("id", categoryId)
      .select("id,name,slug,description,created_at,updated_at")
      .maybeSingle();

    if (error) return throwCategoryWriteError(error);
    return data ? parseCategory(data) : null;
  }

  async delete(client: SupabaseClient, categoryId: string): Promise<boolean> {
    const { data, error } = await client
      .from("categories")
      .delete()
      .eq("id", categoryId)
      .select("id")
      .maybeSingle();

    if (error) databaseUnavailable();
    return data !== null;
  }
}
