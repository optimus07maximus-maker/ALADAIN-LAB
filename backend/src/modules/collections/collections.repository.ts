import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  collectionRecordSchema,
  type CollectionRecord,
  type CreateCollectionInput,
  type ListCollectionsQuery,
  type UpdateCollectionInput,
} from "./collections.schema.js";

export type CollectionListResult = {
  items: CollectionRecord[];
  total: number;
};

function parseCollectionRecord(value: unknown): CollectionRecord {
  const parsed = collectionRecordSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(500, "INVALID_COLLECTION_RECORD", "The database returned an invalid collection");
  }
  return parsed.data;
}

function throwDatabaseError(): never {
  throw new AppError(503, "COLLECTIONS_DATABASE_UNAVAILABLE", "The collections data could not be accessed");
}

export class CollectionsRepository {
  async list(
    client: SupabaseClient,
    userId: string,
    query: ListCollectionsQuery,
  ): Promise<CollectionListResult> {
    let request = client
      .from("collections")
      .select("id,user_id,name,description,created_at,updated_at", { count: "exact" })
      .eq("user_id", userId);

    if (query.q) request = request.ilike("name", `%${query.q}%`);

    const from = (query.page - 1) * query.pageSize;
    const { data, error, count } = await request
      .order(query.sort, { ascending: query.order === "asc" })
      .range(from, from + query.pageSize - 1);

    if (error || !data || count === null) throwDatabaseError();
    return {
      items: data.map(parseCollectionRecord),
      total: count,
    };
  }

  async findById(
    client: SupabaseClient,
    userId: string,
    collectionId: string,
  ): Promise<CollectionRecord | null> {
    const { data, error } = await client
      .from("collections")
      .select("id,user_id,name,description,created_at,updated_at")
      .eq("id", collectionId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throwDatabaseError();
    return data ? parseCollectionRecord(data) : null;
  }

  async create(
    client: SupabaseClient,
    userId: string,
    input: CreateCollectionInput,
  ): Promise<CollectionRecord> {
    const { data, error } = await client
      .from("collections")
      .insert({
        user_id: userId,
        name: input.name,
        description: input.description ?? null,
      })
      .select("id,user_id,name,description,created_at,updated_at")
      .single();

    if (error || !data) throwDatabaseError();
    return parseCollectionRecord(data);
  }

  async update(
    client: SupabaseClient,
    userId: string,
    collectionId: string,
    input: UpdateCollectionInput,
  ): Promise<CollectionRecord | null> {
    const { data, error } = await client
      .from("collections")
      .update(input)
      .eq("id", collectionId)
      .eq("user_id", userId)
      .select("id,user_id,name,description,created_at,updated_at")
      .maybeSingle();

    if (error) throwDatabaseError();
    return data ? parseCollectionRecord(data) : null;
  }

  async delete(client: SupabaseClient, userId: string, collectionId: string): Promise<boolean> {
    const { data, error } = await client
      .from("collections")
      .delete()
      .eq("id", collectionId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (error) throwDatabaseError();
    return data !== null;
  }
}
