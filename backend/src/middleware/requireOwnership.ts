import type { Request, RequestHandler, Response } from "express";
import { AppError } from "../shared/errors/AppError.js";

export type OwnerResolver = (
  request: Request,
  response: Response,
) => Promise<string | null>;

export function requireOwnership(resolveOwner: OwnerResolver): RequestHandler {
  return async (request, response, next) => {
    const userId = response.locals.user?.id;
    if (!userId) {
      return next(new AppError(401, "UNAUTHENTICATED", "Authentication required"));
    }

    const ownerId = await resolveOwner(request, response);
    if (ownerId !== userId) {
      return next(new AppError(404, "RESOURCE_NOT_FOUND", "Resource not found"));
    }
    next();
  };
}
