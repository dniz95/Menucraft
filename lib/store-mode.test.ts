import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isSupabaseConfigured, storeModeFromEnv } from "./store-mode";

describe("store mode", () => {
  it("stays on the JSON file until both Supabase values are set", () => {
    assert.equal(storeModeFromEnv({}), "file");
    assert.equal(storeModeFromEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co" }), "file");
    assert.equal(storeModeFromEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon" }), "file");
    assert.equal(
      storeModeFromEnv({
        NEXT_PUBLIC_SUPABASE_URL: "   ",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
      }),
      "file",
    );
    assert.equal(storeModeFromEnv({ SUPABASE_SERVICE_ROLE_KEY: "secret" }), "file");
    assert.equal(isSupabaseConfigured({}), false);
  });

  it("uses Supabase when the URL and anon key are both set", () => {
    const env = {
      NEXT_PUBLIC_SUPABASE_URL: " https://example.supabase.co ",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: " anon-key ",
    };
    assert.equal(storeModeFromEnv(env), "supabase");
    assert.equal(isSupabaseConfigured(env), true);
  });
});
