import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  noteAttachmentRecordSchema,
  type NoteAttachmentRecord,
} from "./note-attachments.schema.js";

function databaseUnavailable(): never {
  throw new AppError(503, "ATTACHMENTS_DATABASE_UNAVAILABLE", "Note attachments could not be accessed");
}

function parseAttachment(value: unknown): NoteAttachmentRecord {
  const parsed = noteAttachmentRecordSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(500, "INVALID_ATTACHMENT_RECORD", "The database returned an invalid attachment");
  }
  return parsed.data;
}

export class NoteAttachmentsRepository {
  async listForNote(
    client: SupabaseClient,
    userId: string,
    noteId: string,
  ): Promise<NoteAttachmentRecord[]> {
    const { data, error } = await client
      .from("attachments")
      .select("id,user_id,note_id,file_name,file_path,mime_type,file_size,created_at")
      .eq("user_id", userId)
      .eq("note_id", noteId)
      .order("created_at", { ascending: true });

    if (error || !data) databaseUnavailable();
    return data.map(parseAttachment);
  }

  async create(
    client: SupabaseClient,
    input: Omit<NoteAttachmentRecord, "id" | "created_at">,
  ): Promise<NoteAttachmentRecord> {
    const { data, error } = await client
      .from("attachments")
      .insert(input)
      .select("id,user_id,note_id,file_name,file_path,mime_type,file_size,created_at")
      .single();

    if (error || !data) databaseUnavailable();
    return parseAttachment(data);
  }
}
