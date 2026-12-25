import { Router, type RequestHandler } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { createCollectionsController } from "./collections.controller.js";
import { collectionsService, type CollectionsServiceContract } from "./collections.service.js";

export function createCollectionsRouter(
  options: {
    authenticateMiddleware?: RequestHandler;
    service?: CollectionsServiceContract;
  } = {},
) {
  const router = Router();
  const controller = createCollectionsController(options.service);

  router.use(options.authenticateMiddleware ?? authenticate);
  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:id", controller.get);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
