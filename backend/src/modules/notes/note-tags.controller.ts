import type { Request, Response } from "express";
import { getAuthenticatedContext } from "../../shared/auth/authenticatedContext.js";
import { noteIdSchema, noteTagsInputSchema } from "./note-tags.schema.js";
import { noteTagsService, type NoteTagsServiceContract } from "./note-tags.service.js";

export function createNoteTagsController(service: NoteTagsServiceContract = noteTagsService) {
  return {
    list: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const noteId = noteIdSchema.parse(request.params.id);
      const tags = await service.list(accessToken, userId, noteId);
      response.status(200).json({ success: true, data: { tags } });
    },
    replace: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const noteId = noteIdSchema.parse(request.params.id);
      const input = noteTagsInputSchema.parse(request.body);
      const tags = await service.replace(accessToken, userId, noteId, input);
      response.status(200).json({ success: true, data: { tags } });
    },
  };
}
