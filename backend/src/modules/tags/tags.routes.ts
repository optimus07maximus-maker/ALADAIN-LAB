import { Router, type RequestHandler } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { createTagsController } from "./tags.controller.js";
import { tagsService, type TagsServiceContract } from "./tags.service.js";

export function createTagsRouter(
  options: {
    authenticateMiddleware?: RequestHandler;
    service?: TagsServiceContract;
  } = {},
) {
  const router = Router();
  const controller = createTagsController(options.service);

  router.use(options.authenticateMiddleware ?? authenticate);
  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:id", controller.get);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
