import { z } from "zod";
import { userRoleSchema } from "../../shared/auth/roles.js";

export const profileSchema = z.object({
  id: z.uuid(),
  full_name: z.string().nullable(),
  username: z.string().nullable(),
  avatar_url: z.string().nullable(),
  phone: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const updateProfileSchema = z.object({
  full_name: z.string().trim().max(120).nullable().optional(),
  username: z.string().trim().min(3).max(50).nullable().optional(),
  phone: z.string().trim().max(40).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: "At least one profile field must be provided",
});

export const userRolesSchema = userRoleSchema.array();

export type ProfileRecord = z.infer<typeof profileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
