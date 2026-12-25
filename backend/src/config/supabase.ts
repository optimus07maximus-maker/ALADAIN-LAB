import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env.js";
import { AppError } from "../shared/errors/AppError.js";

export function getSupabaseForUser(accessToken: string): SupabaseClient {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    throw new AppError(
      503,
      "SUPABASE_USER_CLIENT_UNAVAILABLE",
      "Supabase user-scoped database access is not configured",
    );
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
