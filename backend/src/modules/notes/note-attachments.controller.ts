import type { Request, Response } from "express";
import { getAuthenticatedContext } from "../../shared/auth/authenticatedContext.js";
import { AppError } from "../../shared/errors/AppError.js";
import { noteIdSchema } from "./notes.schema.js";
import { noteAttachmentFileNameSchema } from "./note-attachments.schema.js";
import {
  noteAttachmentsService,
  type NoteAttachmentsServiceContract,
} from "./note-attachments.service.js";

export function createNoteAttachmentsController(
  service: NoteAttachmentsServiceContract = noteAttachmentsService,
) {
  return {
    list: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const attachments = await service.list(
        accessToken,
        userId,
        noteIdSchema.parse(request.params.id),
      );
      response.status(200).json({ success: true, data: { attachments } });
    },
    create: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const file = Buffer.isBuffer(request.body) ? request.body : null;
      if (!file) {
        throw new AppError(400, "ATTACHMENT_BODY_REQUIRED", "A file body is required");
      }

      const attachment = await service.create(
        accessToken,
        userId,
        noteIdSchema.parse(request.params.id),
        noteAttachmentFileNameSchema.parse(request.query.name),
        request.get("content-type") ?? "",
        file,
      );
      response.status(201).json({ success: true, data: { attachment } });
    },
  };
}
