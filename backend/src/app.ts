import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { AppError } from "./shared/errors/AppError.js";
import { authenticate } from "./middleware/authenticate.js";
import { createNotesRouter } from "./modules/notes/notes.routes.js";
import { createCollectionsRouter } from "./modules/collections/collections.routes.js";
import { createUsersRouter } from "./modules/users/users.routes.js";
import { createTagsRouter } from "./modules/tags/tags.routes.js";
import { createCategoriesRouter } from "./modules/categories/categories.routes.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  const allowedOrigins = env.CORS_ORIGIN
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError(403, "CORS_ORIGIN_DENIED", "Origin is not allowed"));
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(pinoHttp());

  app.get("/api/v1/health", (_request, response) => {
    response.status(200).json({
      status: "ok",
      service: "aladain-lab-api",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/v1/auth/me", authenticate, (_request, response) => {
    response.status(200).json({
      success: true,
      data: {
        user: response.locals.user,
      },
    });
  });

  app.use("/api/v1/users", createUsersRouter());
  app.use("/api/v1/tags", createTagsRouter());
  app.use("/api/v1/categories", createCategoriesRouter());
  app.use("/api/v1/notes", createNotesRouter());
  app.use("/api/v1/collections", createCollectionsRouter());

  app.use((_request, _response, next) => {
    next(new AppError(404, "ROUTE_NOT_FOUND", "Route not found"));
  });

  app.use(errorHandler);

  return app;
}
