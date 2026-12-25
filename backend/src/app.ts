import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { AppError } from "./shared/errors/AppError.js";
import { authenticate } from "./middleware/authenticate.js";

export function createApp() {
  const app = express();
  const allowedOrigins = env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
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

  app.use((_request, _response, next) => {
    next(new AppError(404, "ROUTE_NOT_FOUND", "Route not found"));
  });

  app.use(errorHandler);

  return app;
}
