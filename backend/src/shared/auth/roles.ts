import { z } from "zod";

export const userRoleSchema = z.enum(["user", "moderator", "admin"]);
export type UserRole = z.infer<typeof userRoleSchema>;
