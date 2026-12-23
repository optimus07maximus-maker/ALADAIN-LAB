import type { NextFunction, Request, Response } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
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

  try {
    const { data, error } = await getSupabaseAdmin().auth.getUser(token);
    if (error || !data.user) {
      return next(new AppError(401, "INVALID_SESSION", "Session is invalid or expired"));
    }

    response.locals.user = {
      id: data.user.id,
      email: data.user.email ?? null,
      role: data.user.role ?? "authenticated",
    };
    next();
  } catch {
    next(new AppError(503, "AUTH_SERVICE_UNAVAILABLE", "Authentication service unavailable"));
  }
}
