import type { Request, Response } from "express";
import { getAuthenticatedContext } from "../../shared/auth/authenticatedContext.js";
import {
  createNoteSchema,
  listNotesQuerySchema,
  noteIdSchema,
  updateNoteSchema,
} from "./notes.schema.js";
import { notesService, type NotesServiceContract } from "./notes.service.js";

export function createNotesController(service: NotesServiceContract = notesService) {
  return {
    list: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const query = listNotesQuerySchema.parse(request.query);
      const result = await service.list(accessToken, userId, query);
      response.status(200).json({
        success: true,
        data: {
          items: result.items,
          pagination: {
            page: query.page,
            pageSize: query.pageSize,
            total: result.total,
          },
        },
      });
    },
    get: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const note = await service.get(accessToken, userId, noteIdSchema.parse(request.params.id));
      response.status(200).json({ success: true, data: { note } });
    },
    create: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const note = await service.create(accessToken, userId, createNoteSchema.parse(request.body));
      response.status(201).json({ success: true, data: { note } });
    },
    update: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const note = await service.update(
        accessToken,
        userId,
        noteIdSchema.parse(request.params.id),
        updateNoteSchema.parse(request.body),
      );
      response.status(200).json({ success: true, data: { note } });
    },
    delete: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      await service.delete(accessToken, userId, noteIdSchema.parse(request.params.id));
      response.status(204).end();
    },
  };
}
