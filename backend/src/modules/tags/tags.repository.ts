import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  tagRecordSchema,
  type CreateTagInput,
  type ListTagsQuery,
  type TagRecord,
} from "./tags.schema.js";

export type TagListResult = {
  items: TagRecord[];
  total: number;
};

function databaseUnavailable(): never {
  throw new AppError(503, "TAGS_DATABASE_UNAVAILABLE", "Tags could not be accessed");
}

function parseTag(value: unknown): TagRecord {
  const parsed = tagRecordSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(500, "INVALID_TAG_RECORD", "The database returned an invalid tag");
  }
  return parsed.data;
}

function throwTagWriteError(error: { code?: string } | null): never {
  if (error?.code === "23505") {
    throw new AppError(409, "TAG_NAME_TAKEN", "A tag with this name already exists");
  }
  return databaseUnavailable();
}

export class TagsRepository {
  async list(
    client: SupabaseClient,
    userId: string,
    query: ListTagsQuery,
  ): Promise<TagListResult> {
    let request = client
      .from("tags")
      .select("id,user_id,name,created_at", { count: "exact" })
      .eq("user_id", userId);

    if (query.q) request = request.ilike("name", `%${query.q}%`);

    const from = (query.page - 1) * query.pageSize;
    const { data, error, count } = await request
      .order("name", { ascending: query.order === "asc" })
      .range(from, from + query.pageSize - 1);

    if (error || !data || count === null) databaseUnavailable();
    return { items: data.map(parseTag), total: count };
  }

  async findById(
    client: SupabaseClient,
    userId: string,
    tagId: string,
  ): Promise<TagRecord | null> {
    const { data, error } = await client
      .from("tags")
      .select("id,user_id,name,created_at")
      .eq("id", tagId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) databaseUnavailable();
    return data ? parseTag(data) : null;
  }

  async create(
    client: SupabaseClient,
    userId: string,
    input: CreateTagInput,
  ): Promise<TagRecord> {
    const { data, error } = await client
      .from("tags")
      .insert({ user_id: userId, name: input.name })
      .select("id,user_id,name,created_at")
      .single();

    if (error || !data) return throwTagWriteError(error);
    return parseTag(data);
  }

  async update(
    client: SupabaseClient,
    userId: string,
    tagId: string,
    input: CreateTagInput,
  ): Promise<TagRecord | null> {
    const { data, error } = await client
      .from("tags")
      .update(input)
      .eq("id", tagId)
      .eq("user_id", userId)
      .select("id,user_id,name,created_at")
      .maybeSingle();

    if (error) return throwTagWriteError(error);
    return data ? parseTag(data) : null;
  }

  async delete(client: SupabaseClient, userId: string, tagId: string): Promise<boolean> {
    const { data, error } = await client
      .from("tags")
      .delete()
      .eq("id", tagId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (error) databaseUnavailable();
    return data !== null;
  }
}
