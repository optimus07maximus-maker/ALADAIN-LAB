import type { Request, Response } from "express";
import { getAuthenticatedContext } from "../../shared/auth/authenticatedContext.js";
import {
  collectionIdSchema,
  createCollectionSchema,
  listCollectionsQuerySchema,
  updateCollectionSchema,
} from "./collections.schema.js";
import { collectionsService, type CollectionsServiceContract } from "./collections.service.js";

export function createCollectionsController(service: CollectionsServiceContract = collectionsService) {
  return {
    list: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const query = listCollectionsQuerySchema.parse(request.query);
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
      const collection = await service.get(
        accessToken,
        userId,
        collectionIdSchema.parse(request.params.id),
      );
      response.status(200).json({ success: true, data: { collection } });
    },
    create: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const collection = await service.create(
        accessToken,
        userId,
        createCollectionSchema.parse(request.body),
      );
      response.status(201).json({ success: true, data: { collection } });
    },
    update: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const collection = await service.update(
        accessToken,
        userId,
        collectionIdSchema.parse(request.params.id),
        updateCollectionSchema.parse(request.body),
      );
      response.status(200).json({ success: true, data: { collection } });
    },
    delete: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      await service.delete(
        accessToken,
        userId,
        collectionIdSchema.parse(request.params.id),
      );
      response.status(204).end();
    },
  };
}
