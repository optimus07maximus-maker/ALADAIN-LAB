import { getSupabaseForUser } from "../../config/supabase.js";
import { AppError } from "../../shared/errors/AppError.js";
import type { TagRecord } from "../tags/tags.schema.js";
import type { NoteTagsInput } from "./note-tags.schema.js";
import { NoteTagsRepository } from "./note-tags.repository.js";

export interface NoteTagsServiceContract {
  list(accessToken: string, userId: string, noteId: string): Promise<TagRecord[]>;
  replace(
    accessToken: string,
    userId: string,
    noteId: string,
    input: NoteTagsInput,
  ): Promise<TagRecord[]>;
}

export class NoteTagsService implements NoteTagsServiceContract {
  constructor(private readonly repository = new NoteTagsRepository()) {}

  async list(accessToken: string, userId: string, noteId: string) {
    const tags = await this.repository.listForNote(
      getSupabaseForUser(accessToken),
      userId,
      noteId,
    );
    if (!tags) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found");
    return tags;
  }

  async replace(
    accessToken: string,
    userId: string,
    noteId: string,
    input: NoteTagsInput,
  ) {
    const tags = await this.repository.replaceForNote(
      getSupabaseForUser(accessToken),
      userId,
      noteId,
      input.tag_ids,
    );
    if (!tags) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found");
    return tags;
  }
}

export const noteTagsService = new NoteTagsService();
