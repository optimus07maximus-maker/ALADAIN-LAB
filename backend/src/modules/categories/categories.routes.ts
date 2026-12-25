import { Router, type RequestHandler } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import { loadUserRoles } from "../../middleware/loadUserRoles.js";
import { createCategoriesController } from "./categories.controller.js";
import { categoriesService, type CategoriesServiceContract } from "./categories.service.js";

export function createCategoriesRouter(
  options: {
    authenticateMiddleware?: RequestHandler;
    loadRolesMiddleware?: RequestHandler;
    adminAuthorizationMiddleware?: RequestHandler;
    service?: CategoriesServiceContract;
  } = {},
) {
  const router = Router();
  const controller = createCategoriesController(options.service);
  const loadRoles = options.loadRolesMiddleware ?? loadUserRoles;
  const requireAdmin = options.adminAuthorizationMiddleware ?? authorize("admin");

  router.use(options.authenticateMiddleware ?? authenticate);
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", loadRoles, requireAdmin, controller.create);
  router.patch("/:id", loadRoles, requireAdmin, controller.update);
  router.delete("/:id", loadRoles, requireAdmin, controller.delete);

  return router;
}
