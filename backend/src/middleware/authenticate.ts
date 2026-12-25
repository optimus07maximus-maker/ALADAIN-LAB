import type { NextFunction, Request, Response } from "express";
import { getSupabaseForUser } from "../config/supabase.js";
import { AppError } from "../shared/errors/AppError.js";

export async function authenticate(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const authorization = request.header("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return next(new AppError(401, "UNAUTHENTICATED", "Authentication required"));
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token) {
    return next(new AppError(401, "UNAUTHENTICATED", "Authentication required"));
  }

  const supabase = getSupabaseForUser(token);
  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      return next(new AppError(401, "INVALID_SESSION", "Session is invalid or expired"));
    }

    response.locals.user = {
      id: data.user.id,
      email: data.user.email ?? null,
      authRole: data.user.role ?? "authenticated",
    };
    response.locals.accessToken = token;
    next();
  } catch {
    next(new AppError(503, "AUTH_SERVICE_UNAVAILABLE", "Authentication service unavailable"));
  }
}
