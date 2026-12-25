import { getSupabaseForUser } from "../../config/supabase.js";
import type { UpdateProfileInput } from "./users.schema.js";
import { UsersRepository } from "./users.repository.js";

export interface UsersServiceContract {
  getMe(accessToken: string, userId: string): ReturnType<UsersRepository["findMe"]>;
  updateMe(
    accessToken: string,
    userId: string,
    input: UpdateProfileInput,
  ): ReturnType<UsersRepository["updateMe"]>;
}

export class UsersService implements UsersServiceContract {
  constructor(private readonly repository = new UsersRepository()) {}

  getMe(accessToken: string, userId: string) {
    return this.repository.findMe(getSupabaseForUser(accessToken), userId);
  }

  updateMe(accessToken: string, userId: string, input: UpdateProfileInput) {
    return this.repository.updateMe(getSupabaseForUser(accessToken), userId, input);
  }
}

export const usersService = new UsersService();
