import type { Request, Response } from "express";
import { getAuthenticatedContext } from "../../shared/auth/authenticatedContext.js";
import { tagsService, type TagsServiceContract } from "./tags.service.js";
import { createTagSchema, listTagsQuerySchema, tagIdSchema, updateTagSchema } from "./tags.schema.js";

export function createTagsController(service: TagsServiceContract = tagsService) {
  return {
    list: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const query = listTagsQuerySchema.parse(request.query);
      const result = await service.list(accessToken, userId, query);
      response.status(200).json({
        success: true,
        data: {
          items: result.items,
          pagination: { page: query.page, pageSize: query.pageSize, total: result.total },
        },
      });
    },
    get: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const tag = await service.get(accessToken, userId, tagIdSchema.parse(request.params.id));
      response.status(200).json({ success: true, data: { tag } });
    },
    create: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const tag = await service.create(accessToken, userId, createTagSchema.parse(request.body));
      response.status(201).json({ success: true, data: { tag } });
    },
    update: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const tag = await service.update(
        accessToken,
        userId,
        tagIdSchema.parse(request.params.id),
        updateTagSchema.parse(request.body),
      );
      response.status(200).json({ success: true, data: { tag } });
    },
    delete: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      await service.delete(accessToken, userId, tagIdSchema.parse(request.params.id));
      response.status(204).end();
    },
  };
}
