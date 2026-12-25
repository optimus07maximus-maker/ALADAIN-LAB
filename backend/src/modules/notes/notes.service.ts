import { getSupabaseForUser } from "../../config/supabase.js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  type CreateNoteInput,
  type ListNotesQuery,
  type NoteRecord,
  type UpdateNoteInput,
} from "./notes.schema.js";
import { NotesRepository, type NoteListResult } from "./notes.repository.js";

export interface NotesServiceContract {
  list(accessToken: string, userId: string, query: ListNotesQuery): Promise<NoteListResult>;
  get(accessToken: string, userId: string, noteId: string): Promise<NoteRecord>;
  create(accessToken: string, userId: string, input: CreateNoteInput): Promise<NoteRecord>;
  update(
    accessToken: string,
    userId: string,
    noteId: string,
    input: UpdateNoteInput,
  ): Promise<NoteRecord>;
  delete(accessToken: string, userId: string, noteId: string): Promise<void>;
}

export class NotesService implements NotesServiceContract {
  constructor(private readonly repository = new NotesRepository()) {}

  async list(accessToken: string, userId: string, query: ListNotesQuery) {
    return this.repository.list(getSupabaseForUser(accessToken), userId, query);
  }

  async get(accessToken: string, userId: string, noteId: string) {
    const note = await this.repository.findById(getSupabaseForUser(accessToken), userId, noteId);
    if (!note) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found");
    return note;
  }

  async create(accessToken: string, userId: string, input: CreateNoteInput) {
    return this.repository.create(getSupabaseForUser(accessToken), userId, input);
  }

  async update(accessToken: string, userId: string, noteId: string, input: UpdateNoteInput) {
    const note = await this.repository.update(
      getSupabaseForUser(accessToken),
      userId,
      noteId,
      input,
    );
    if (!note) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found");
    return note;
  }

  async delete(accessToken: string, userId: string, noteId: string) {
    const deleted = await this.repository.delete(getSupabaseForUser(accessToken), userId, noteId);
    if (!deleted) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found");
  }
}

export const notesService = new NotesService();
