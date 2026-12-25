import type { Request, Response } from "express";
import { getAuthenticatedContext } from "../../shared/auth/authenticatedContext.js";
import {
  categoryIdSchema,
  createCategorySchema,
  listCategoriesQuerySchema,
  updateCategorySchema,
} from "./categories.schema.js";
import { categoriesService, type CategoriesServiceContract } from "./categories.service.js";

export function createCategoriesController(service: CategoriesServiceContract = categoriesService) {
  return {
    list: async (request: Request, response: Response) => {
      const { accessToken } = getAuthenticatedContext(response);
      const query = listCategoriesQuerySchema.parse(request.query);
      const result = await service.list(accessToken, query);
      response.status(200).json({
        success: true,
        data: {
          items: result.items,
          pagination: { page: query.page, pageSize: query.pageSize, total: result.total },
        },
      });
    },
    get: async (request: Request, response: Response) => {
      const { accessToken } = getAuthenticatedContext(response);
      const category = await service.get(accessToken, categoryIdSchema.parse(request.params.id));
      response.status(200).json({ success: true, data: { category } });
    },
    create: async (request: Request, response: Response) => {
      const { accessToken } = getAuthenticatedContext(response);
      const category = await service.create(
        accessToken,
        createCategorySchema.parse(request.body),
      );
      response.status(201).json({ success: true, data: { category } });
    },
    update: async (request: Request, response: Response) => {
      const { accessToken } = getAuthenticatedContext(response);
      const category = await service.update(
        accessToken,
        categoryIdSchema.parse(request.params.id),
        updateCategorySchema.parse(request.body),
      );
      response.status(200).json({ success: true, data: { category } });
    },
    delete: async (request: Request, response: Response) => {
      const { accessToken } = getAuthenticatedContext(response);
      await service.delete(accessToken, categoryIdSchema.parse(request.params.id));
      response.status(204).end();
    },
  };
}
