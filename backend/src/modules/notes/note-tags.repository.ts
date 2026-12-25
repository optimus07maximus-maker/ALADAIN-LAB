import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../shared/errors/AppError.js";
import { tagRecordSchema, type TagRecord } from "../tags/tags.schema.js";

function databaseUnavailable(): never {
  throw new AppError(503, "NOTE_TAGS_DATABASE_UNAVAILABLE", "Note tags could not be accessed");
}

function parseTags(value: unknown[]): TagRecord[] {
  return value.map((item) => {
    const parsed = tagRecordSchema.safeParse(item);
    if (!parsed.success) {
      throw new AppError(500, "INVALID_TAG_RECORD", "The database returned an invalid tag");
    }
    return parsed.data;
  });
}

export class NoteTagsRepository {
  async listForNote(
    client: SupabaseClient,
    userId: string,
    noteId: string,
  ): Promise<TagRecord[] | null> {
    const { data: note, error: noteError } = await client
      .from("notes")
      .select("id")
      .eq("id", noteId)
      .eq("user_id", userId)
      .maybeSingle();
    if (noteError) databaseUnavailable();
    if (!note) return null;

    const { data: relations, error: relationError } = await client
      .from("note_tags")
      .select("tag_id")
      .eq("note_id", noteId);
    if (relationError || !relations) databaseUnavailable();

    const tagIds = relations.map(({ tag_id }) => tag_id);
    if (tagIds.length === 0) return [];

    const { data: tags, error: tagsError } = await client
      .from("tags")
      .select("id,user_id,name,created_at")
      .eq("user_id", userId)
      .in("id", tagIds);
    if (tagsError || !tags) databaseUnavailable();
    return parseTags(tags);
  }

  async replaceForNote(
    client: SupabaseClient,
    userId: string,
    noteId: string,
    tagIds: string[],
  ): Promise<TagRecord[] | null> {
    const { data: note, error: noteError } = await client
      .from("notes")
      .select("id")
      .eq("id", noteId)
      .eq("user_id", userId)
      .maybeSingle();
    if (noteError) databaseUnavailable();
    if (!note) return null;

    if (tagIds.length > 0) {
      const { data: ownedTags, error: tagsError } = await client
        .from("tags")
        .select("id")
        .eq("user_id", userId)
        .in("id", tagIds);
      if (tagsError || !ownedTags) databaseUnavailable();
      if (ownedTags.length !== tagIds.length) {
        throw new AppError(400, "INVALID_TAGS", "One or more tags are unavailable");
      }
    }

    const { error } = await client.rpc("replace_note_tags", {
      p_note_id: noteId,
      p_tag_ids: tagIds,
    });
    if (error) databaseUnavailable();

    return this.listForNote(client, userId, noteId);
  }
}
