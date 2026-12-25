import type { RequestHandler } from "express";
import { getSupabaseForUser } from "../config/supabase.js";
import { userRoleSchema } from "../shared/auth/roles.js";
import { AppError } from "../shared/errors/AppError.js";

export const loadUserRoles: RequestHandler = async (_request, response, next) => {
  const { accessToken, user } = response.locals;
  if (!accessToken || !user?.id) {
    return next(new AppError(401, "UNAUTHENTICATED", "Authentication required"));
  }

  const { data, error } = await getSupabaseForUser(accessToken)
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (error || !data) {
    return next(new AppError(503, "ROLES_UNAVAILABLE", "User permissions could not be loaded"));
  }

  const roles = userRoleSchema.array().safeParse(data.map(({ role }) => role));
  if (!roles.success) {
    return next(new AppError(500, "INVALID_USER_ROLES", "The user permissions are invalid"));
  }

  response.locals.roles = roles.data;
  next();
};
