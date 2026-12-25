import { Router, type RequestHandler } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { createUsersController } from "./users.controller.js";
import { usersService, type UsersServiceContract } from "./users.service.js";

export function createUsersRouter(
  options: {
    authenticateMiddleware?: RequestHandler;
    service?: UsersServiceContract;
  } = {},
) {
  const router = Router();
  const controller = createUsersController(options.service);

  router.use(options.authenticateMiddleware ?? authenticate);
  router.get("/me", controller.getMe);
  router.patch("/me", controller.updateMe);

  return router;
}
