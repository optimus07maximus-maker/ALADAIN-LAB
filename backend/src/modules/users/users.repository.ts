import type { SupabaseClient } from "@supabase/supabase-js";
import { userRolesSchema, profileSchema, type ProfileRecord, type UpdateProfileInput, type UserRole } from "./users.schema.js";
import { AppError } from "../../shared/errors/AppError.js";

export type UserMeResult = {
  profile: ProfileRecord;
  roles: UserRole[];
};

function databaseUnavailable(): never {
  throw new AppError(503, "USERS_DATABASE_UNAVAILABLE", "User data could not be accessed");
}

function parseProfile(value: unknown): ProfileRecord {
  const parsed = profileSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(500, "INVALID_PROFILE_RECORD", "The database returned an invalid profile");
  }
  return parsed.data;
}

export class UsersRepository {
  async findMe(client: SupabaseClient, userId: string): Promise<UserMeResult> {
    const [profileResult, rolesResult] = await Promise.all([
      client
        .from("profiles")
        .select("id,full_name,username,avatar_url,phone,created_at,updated_at")
        .eq("id", userId)
        .maybeSingle(),
      client
        .from("user_roles")
        .select("role")
        .eq("user_id", userId),
    ]);

    if (profileResult.error || rolesResult.error) databaseUnavailable();
    if (!profileResult.data) {
      throw new AppError(404, "PROFILE_NOT_FOUND", "User profile not found");
    }

    const roles = userRolesSchema.safeParse(rolesResult.data.map(({ role }) => role));
    if (!roles.success) {
      throw new AppError(500, "INVALID_USER_ROLES", "The database returned invalid user permissions");
    }

    return {
      profile: parseProfile(profileResult.data),
      roles: roles.data,
    };
  }

  async updateMe(
    client: SupabaseClient,
    userId: string,
    input: UpdateProfileInput,
  ): Promise<ProfileRecord> {
    const { data, error } = await client
      .from("profiles")
      .update(input)
      .eq("id", userId)
      .select("id,full_name,username,avatar_url,phone,created_at,updated_at")
      .maybeSingle();

    if (error?.code === "23505") {
      throw new AppError(409, "USERNAME_TAKEN", "This username is already in use");
    }
    if (error) databaseUnavailable();
    if (!data) throw new AppError(404, "PROFILE_NOT_FOUND", "User profile not found");
    return parseProfile(data);
  }
}
