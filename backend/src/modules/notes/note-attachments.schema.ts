import { z } from "zod";

export const noteAttachmentMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const noteAttachmentMimeTypeSchema = z.enum(noteAttachmentMimeTypes);

export const noteAttachmentFileNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(255)
  .refine((value) => !/[\\/\u0000-\u001f\u007f]/.test(value));

export const noteAttachmentRecordSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  note_id: z.uuid(),
  file_name: z.string(),
  file_path: z.string(),
  mime_type: noteAttachmentMimeTypeSchema,
  file_size: z.number().int().nonnegative(),
  created_at: z.string(),
});

export type NoteAttachmentRecord = z.infer<typeof noteAttachmentRecordSchema>;

export type NoteAttachment = NoteAttachmentRecord & {
  signed_url: string;
  expires_at: string;
};
