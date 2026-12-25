import type { Response } from "express";
import { AppError } from "../errors/AppError.js";

export function getAuthenticatedContext(response: Response) {
  const { accessToken, user } = response.locals;
  if (typeof accessToken !== "string" || !user?.id) {
    throw new AppError(401, "UNAUTHENTICATED", "Authentication required");
  }
  return { accessToken, userId: user.id };
}
