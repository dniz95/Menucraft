export type StoreMode = "file" | "supabase";

type EnvSource = {
  [key: string]: string | undefined;
};

/**
 * Supabase is on only when both public values are set.
 * The service-role key is intentionally not part of this switch: the app
 * talks to Supabase with the anon key and the signed-in owner, so Row Level
 * Security stays in effect.
 */
export function storeModeFromEnv(env: EnvSource = process.env): StoreMode {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (url && anonKey) return "supabase";
  return "file";
}

export function isSupabaseConfigured(env: EnvSource = process.env): boolean {
  return storeModeFromEnv(env) === "supabase";
}

export function supabasePublicEnv(env: EnvSource = process.env): {
  url: string;
  anonKey: string;
} {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !anonKey) {
    throw new Error("Supabase is not configured.");
  }
  return { url, anonKey };
}
