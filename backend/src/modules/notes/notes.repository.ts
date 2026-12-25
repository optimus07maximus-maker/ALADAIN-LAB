import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  noteRecordSchema,
  type CreateNoteInput,
  type ListNotesQuery,
  type NoteRecord,
  type UpdateNoteInput,
} from "./notes.schema.js";

export type NoteListResult = {
  items: NoteRecord[];
  total: number;
};

function parseNoteRecord(value: unknown): NoteRecord {
  const parsed = noteRecordSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(500, "INVALID_NOTE_RECORD", "The database returned an invalid note");
  }
  return parsed.data;
}

function throwDatabaseError(): never {
  throw new AppError(503, "NOTES_DATABASE_UNAVAILABLE", "The notes data could not be accessed");
}

export class NotesRepository {
  async list(
    client: SupabaseClient,
    userId: string,
    query: ListNotesQuery,
  ): Promise<NoteListResult> {
    let request = client
      .from("notes")
      .select("id,user_id,collection_id,title,content,status,created_at,updated_at", { count: "exact" })
      .eq("user_id", userId);

    if (query.status) request = request.eq("status", query.status);
    if (query.q) request = request.ilike("title", `%${query.q}%`);

    const from = (query.page - 1) * query.pageSize;
    const { data, error, count } = await request
      .order(query.sort, { ascending: query.order === "asc" })
      .range(from, from + query.pageSize - 1);

    if (error || !data || count === null) throwDatabaseError();
    return {
      items: data.map(parseNoteRecord),
      total: count,
    };
  }

  async findById(client: SupabaseClient, userId: string, noteId: string): Promise<NoteRecord | null> {
    const { data, error } = await client
      .from("notes")
      .select("id,user_id,collection_id,title,content,status,created_at,updated_at")
      .eq("id", noteId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throwDatabaseError();
    return data ? parseNoteRecord(data) : null;
  }

  async create(client: SupabaseClient, userId: string, input: CreateNoteInput): Promise<NoteRecord> {
    const { data, error } = await client
      .from("notes")
      .insert({
        user_id: userId,
        title: input.title,
        ...(input.content === undefined ? {} : { content: input.content }),
        ...(input.collection_id === undefined ? {} : { collection_id: input.collection_id }),
      })
      .select("id,user_id,collection_id,title,content,status,created_at,updated_at")
      .single();

    if (error || !data) throwDatabaseError();
    return parseNoteRecord(data);
  }

  async update(
    client: SupabaseClient,
    userId: string,
    noteId: string,
    input: UpdateNoteInput,
  ): Promise<NoteRecord | null> {
    const { data, error } = await client
      .from("notes")
      .update(input)
      .eq("id", noteId)
      .eq("user_id", userId)
      .select("id,user_id,collection_id,title,content,status,created_at,updated_at")
      .maybeSingle();

    if (error) throwDatabaseError();
    return data ? parseNoteRecord(data) : null;
  }

  async delete(client: SupabaseClient, userId: string, noteId: string): Promise<boolean> {
    const { data, error } = await client
      .from("notes")
      .delete()
      .eq("id", noteId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (error) throwDatabaseError();
    return data !== null;
  }
}
