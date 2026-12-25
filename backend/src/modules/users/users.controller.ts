import type { Request, Response } from "express";
import { getAuthenticatedContext } from "../../shared/auth/authenticatedContext.js";
import { usersService, type UsersServiceContract } from "./users.service.js";
import { updateProfileSchema } from "./users.schema.js";

export function createUsersController(service: UsersServiceContract = usersService) {
  return {
    getMe: async (_request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const result = await service.getMe(accessToken, userId);
      response.status(200).json({ success: true, data: result });
    },
    updateMe: async (request: Request, response: Response) => {
      const { accessToken, userId } = getAuthenticatedContext(response);
      const profile = await service.updateMe(
        accessToken,
        userId,
        updateProfileSchema.parse(request.body),
      );
      response.status(200).json({ success: true, data: { profile } });
    },
  };
}
