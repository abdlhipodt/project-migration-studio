import { describe, expect, it } from "vitest";

import { getSupabaseClient, isSupabaseConfigured, SUPABASE_URL } from "@/lib/supabase";

describe("Supabase browser connection", () => {
  it("keeps the owner's existing Supabase project as the backend", () => {
    expect(SUPABASE_URL).toBe("https://cvhrxqoizbxqrgwfzicl.supabase.co");
    expect(isSupabaseConfigured()).toBe(true);
  });

  it("reuses one client", () => {
    expect(getSupabaseClient()).toBe(getSupabaseClient());
  });
});
