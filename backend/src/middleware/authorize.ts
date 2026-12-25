import type { RequestHandler } from "express";
import type { UserRole } from "../shared/auth/roles.js";
import { AppError } from "../shared/errors/AppError.js";

export function authorize(...allowedRoles: UserRole[]): RequestHandler {
  return (_request, response, next) => {
    const roles = response.locals.roles;
    if (!roles || !allowedRoles.some((role) => roles.includes(role))) {
      return next(new AppError(403, "FORBIDDEN", "You do not have permission to perform this action"));
    }
    next();
  };
}
