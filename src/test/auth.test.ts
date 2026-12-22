import type { User } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { authErrorMessage, dashboardPath, ensureAccountProfile, readAccountType } from "@/lib/auth";
import { getSupabaseClient } from "@/lib/supabase";

vi.mock("@/lib/supabase", () => ({ getSupabaseClient: vi.fn() }));

describe("email account rules", () => {
  it("accepts only the existing public account types and never an admin type", () => {
    expect(readAccountType("job_seeker")).toBe("job_seeker");
    expect(readAccountType("employer")).toBe("employer");
    expect(readAccountType("admin")).toBeNull();
    expect(readAccountType("مدير")).toBeNull();
    expect(dashboardPath("job_seeker")).toBe("/seeker");
    expect(dashboardPath("employer")).toBe("/employer");
  });

  it("does not overwrite an existing account type with different signup metadata", async () => {
    const profileInsert = vi.fn();
    const relatedInsert = vi.fn();
    const tableBuilder = (table: string) => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn().mockResolvedValue({
            data:
              table === "profiles"
                ? { id: "user-1", full_name: "اسم موجود", phone: null, account_type: "job_seeker" }
                : { user_id: "user-1" },
            error: null,
          }),
        })),
      })),
      insert: table === "profiles" ? profileInsert : relatedInsert,
    });
    vi.mocked(getSupabaseClient).mockReturnValue({
      from: vi.fn((table: string) => tableBuilder(table)),
    } as unknown as ReturnType<typeof getSupabaseClient>);

    const profile = await ensureAccountProfile({
      id: "user-1",
      user_metadata: { account_type: "employer", full_name: "اسم مختلف" },
    } as unknown as User);

    expect(profile.account_type).toBe("job_seeker");
    expect(profile.full_name).toBe("اسم موجود");
    expect(profileInsert).not.toHaveBeenCalled();
    expect(relatedInsert).not.toHaveBeenCalled();
  });

  it("turns expected auth failures into clear Arabic messages", () => {
    expect(authErrorMessage({ code: "invalid_credentials" })).toContain("غير صحيحة");
    expect(authErrorMessage({ code: "email_not_confirmed" })).toContain("رسالة التأكيد");
    expect(authErrorMessage({ code: "over_email_send_rate_limit" })).toContain("محاولات كثيرة");
    expect(authErrorMessage({ code: "otp_expired" })).toContain("رابط الاستعادة");
    expect(authErrorMessage(new Error("Failed to fetch"))).toContain("الإنترنت");
    expect(authErrorMessage({ code: "42501" })).toContain("صلاحيات");
    expect(authErrorMessage(new Error("account_type is immutable"))).toContain("نوع الحساب ثابت");
  });

  it("passes through an existing-profile read failure instead of reporting missing data", async () => {
    const permissionError = { code: "42501", message: "permission denied for table profiles" };
    vi.mocked(getSupabaseClient).mockReturnValue({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: permissionError }),
          })),
        })),
      })),
    } as unknown as ReturnType<typeof getSupabaseClient>);

    await expect(
      ensureAccountProfile({ id: "user-1", user_metadata: {} } as unknown as User),
    ).rejects.toBe(permissionError);
  });
});
