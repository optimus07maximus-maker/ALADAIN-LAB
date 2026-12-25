import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseForUser } from "../../config/supabase.js";
import { AppError } from "../../shared/errors/AppError.js";
import { NotesRepository } from "./notes.repository.js";
import { NoteAttachmentsRepository } from "./note-attachments.repository.js";
import {
  noteAttachmentFileNameSchema,
  noteAttachmentMimeTypeSchema,
  type NoteAttachment,
  type NoteAttachmentRecord,
} from "./note-attachments.schema.js";

const bucket = "note-attachments";
const maxFileSize = 10 * 1024 * 1024;
const signedUrlLifetimeSeconds = 60 * 60;

export interface NoteAttachmentsServiceContract {
  list(accessToken: string, userId: string, noteId: string): Promise<NoteAttachment[]>;
  create(
    accessToken: string,
    userId: string,
    noteId: string,
    fileName: string,
    mimeType: string,
    file: Buffer,
  ): Promise<NoteAttachment>;
}

function isValidFileSignature(file: Buffer, mimeType: string): boolean {
  switch (mimeType) {
    case "image/jpeg":
      return file.length >= 3 && file[0] === 0xff && file[1] === 0xd8 && file[2] === 0xff;
    case "image/png":
      return file.length >= 8 && file.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    case "image/webp":
      return file.length >= 12 && file.toString("ascii", 0, 4) === "RIFF" && file.toString("ascii", 8, 12) === "WEBP";
    case "application/pdf":
      return file.toString("ascii", 0, 5) === "%PDF-";
    case "text/plain":
      return !file.includes(0);
    case "application/msword":
      return file.length >= 8 && file.subarray(0, 8).equals(Buffer.from([208, 207, 17, 224, 161, 177, 26, 225]));
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return file.length >= 4 && file.toString("ascii", 0, 4) === "PK\u0003\u0004";
    default:
      return false;
  }
}

async function createSignedStorageUrl(client: SupabaseClient, filePath: string) {
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrl(filePath, signedUrlLifetimeSeconds);

  if (error || !data) {
    throw new AppError(503, "ATTACHMENT_STORAGE_UNAVAILABLE", "The attachment could not be accessed");
  }

  return {
    signed_url: data.signedUrl,
    expires_at: new Date(Date.now() + signedUrlLifetimeSeconds * 1000).toISOString(),
  };
}

async function createSignedUrl(client: SupabaseClient, attachment: NoteAttachmentRecord) {
  return {
    ...attachment,
    ...(await createSignedStorageUrl(client, attachment.file_path)),
  };
}

export class NoteAttachmentsService implements NoteAttachmentsServiceContract {
  constructor(
    private readonly notesRepository = new NotesRepository(),
    private readonly attachmentsRepository = new NoteAttachmentsRepository(),
  ) {}

  async list(accessToken: string, userId: string, noteId: string) {
    const client = getSupabaseForUser(accessToken);
    const note = await this.notesRepository.findById(client, userId, noteId);
    if (!note) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found");

    const attachments = await this.attachmentsRepository.listForNote(client, userId, noteId);
    return Promise.all(attachments.map((attachment) => createSignedUrl(client, attachment)));
  }

  async create(
    accessToken: string,
    userId: string,
    noteId: string,
    rawFileName: string,
    rawMimeType: string,
    file: Buffer,
  ) {
    const fileName = noteAttachmentFileNameSchema.parse(rawFileName);
    const mimeType = noteAttachmentMimeTypeSchema.safeParse(rawMimeType.split(";")[0]?.trim().toLowerCase());
    if (!mimeType.success) {
      throw new AppError(415, "UNSUPPORTED_ATTACHMENT_TYPE", "This file type is not supported");
    }
    if (file.length === 0 || file.length > maxFileSize) {
      throw new AppError(413, "INVALID_ATTACHMENT_SIZE", "The file must be between 1 byte and 10 MiB");
    }
    if (!isValidFileSignature(file, mimeType.data)) {
      throw new AppError(400, "INVALID_ATTACHMENT_CONTENT", "The file content does not match its type");
    }

    const client = getSupabaseForUser(accessToken);
    const note = await this.notesRepository.findById(client, userId, noteId);
    if (!note) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found");

    const filePath = `${userId}/${noteId}/${randomUUID()}`;
    const { error: uploadError } = await client.storage.from(bucket).upload(filePath, file, {
      contentType: mimeType.data,
      upsert: false,
    });
    if (uploadError) {
      throw new AppError(503, "ATTACHMENT_UPLOAD_FAILED", "The file could not be uploaded");
    }

    try {
      const signedUrl = await createSignedStorageUrl(client, filePath);
      const attachment = await this.attachmentsRepository.create(client, {
        user_id: userId,
        note_id: noteId,
        file_name: fileName,
        file_path: filePath,
        mime_type: mimeType.data,
        file_size: file.length,
      });
      return { ...attachment, ...signedUrl };
    } catch (error) {
      const { error: cleanupError } = await client.storage.from(bucket).remove([filePath]);
      if (cleanupError) {
        throw new AppError(
          500,
          "ATTACHMENT_ROLLBACK_FAILED",
          "The upload could not be completed or cleaned up; contact support",
        );
      }
      throw error;
    }
  }
}

export const noteAttachmentsService = new NoteAttachmentsService();
