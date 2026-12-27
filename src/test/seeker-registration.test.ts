import type { User } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ensureAccountProfile } from "@/lib/auth";
import { readPendingProfile, registrationToProfileForm } from "@/lib/seeker-data";
import {
  saveRegistrationForAccount,
  signUpSeeker,
  type SeekerRegistrationValues,
} from "@/lib/seeker-registration";
import { resetSeekerStorage } from "@/lib/seeker-storage";
import { getSupabaseClient } from "@/lib/supabase";

vi.mock("@/lib/supabase", () => ({ getSupabaseClient: vi.fn() }));

const values: SeekerRegistrationValues = {
  fullName: " أحمد صالح ",
  phone: "777123456",
  email: " ahmed@example.com ",
  birthDate: "1998-04-12",
  governorate: "عدن",
  city: "كريتر",
  educationLevel: "بكالوريوس",
  specialization: "محاسبة",
  experience: "1-3 سنوات",
  skills: "محاسبة، إكسل",
  fields: "المالية",
  workPlace: "حضوري",
  bio: "",
  institution: "جامعة عدن",
  qualification: "",
  workType: "دوام كامل",
  salary: "",
  relocation: "نعم",
};

const savedRow = {
  user_id: "user-1",
  updated_at: "2026-12-23T00:00:00Z",
  birth_date: null,
  governorate: null,
  city: null,
  education: null,
  specialization: null,
  experience: null,
  skills: null,
  desired_field: null,
  desired_location: null,
  bio: null,
  institution: null,
  qualification: null,
  work_type: null,
  expected_salary: null,
  willing_to_relocate: null,
};

/** A stand-in client that records every write per table. */
function fakeClient(rows: { profile: unknown; candidate: unknown }) {
  const writes: { table: string; kind: "insert" | "update"; values: Record<string, unknown> }[] = [];
  const updateUser = vi.fn().mockResolvedValue({ error: null });
  const signUp = vi.fn().mockResolvedValue({ data: { session: null }, error: null });
  const from = (table: string) => {
    const row = table === "profiles" ? rows.profile : rows.candidate;
    const read = { maybeSingle: vi.fn().mockResolvedValue({ data: row, error: null }) };
    return {
      select: () => ({ eq: () => read }),
      insert: (inserted: Record<string, unknown>) => {
        writes.push({ table, kind: "insert", values: inserted });
        return Promise.resolve({ error: null });
      },
      update: (updated: Record<string, unknown>) => {
        writes.push({ table, kind: "update", values: updated });
        const result = { data: row, error: null };
        const eq = () => ({
          select: () => ({ maybeSingle: () => Promise.resolve(result) }),
          then: (resolve: (value: typeof result) => unknown) => resolve(result),
        });
        return { eq };
      },
    };
  };
  vi.mocked(getSupabaseClient).mockReturnValue({
    from,
    auth: { updateUser, signUp },
  } as unknown as ReturnType<typeof getSupabaseClient>);
  return { writes, updateUser, signUp };
}

const newUser = (metadata: Record<string, unknown>) =>
  ({ id: "user-1", user_metadata: metadata }) as unknown as User;

beforeEach(() => {
  vi.mocked(getSupabaseClient).mockReset();
  resetSeekerStorage({ fields: true, documents: true });
});

describe("five-step job seeker registration", () => {
  it("creates the account as a job seeker and never sends the password as profile data", async () => {
    const { signUp } = fakeClient({ profile: null, candidate: null });
    const result = await signUpSeeker(values, "secret-pass-1", "https://site.example/login");

    expect(result.hasSession).toBe(false);
    const request = signUp.mock.calls[0]?.[0];
    expect(request.email).toBe("ahmed@example.com");
    expect(request.password).toBe("secret-pass-1");
    expect(request.options.data.account_type).toBe("job_seeker");
    expect(request.options.data.full_name).toBe("أحمد صالح");
    expect(request.options.data.candidate_profile).toEqual(registrationToProfileForm(values));
    expect(JSON.stringify(request.options.data)).not.toContain("secret-pass-1");
  });

  it("saves the registration answers into the new profile on the first sign-in", async () => {
    const { writes, updateUser } = fakeClient({ profile: null, candidate: null });
    await ensureAccountProfile(
      newUser({
        account_type: "job_seeker",
        full_name: "أحمد صالح",
        phone: "777123456",
        candidate_profile: registrationToProfileForm(values),
      }),
    );

    expect(writes.map((write) => `${write.kind} ${write.table}`)).toEqual([
      "insert profiles",
      "insert candidate_profiles",
    ]);
    expect(writes[0]?.values).toMatchObject({
      id: "user-1",
      full_name: "أحمد صالح",
      phone: "777123456",
      account_type: "job_seeker",
    });
    expect(writes[1]?.values).toEqual({
      user_id: "user-1",
      birth_date: "1998-04-12",
      governorate: "عدن",
      city: "كريتر",
      education: "بكالوريوس",
      specialization: "محاسبة",
      experience: "1-3 سنوات",
      skills: ["محاسبة", "إكسل"],
      desired_field: "المالية",
      desired_location: "حضوري",
      bio: null,
      institution: "جامعة عدن",
      qualification: null,
      work_type: "دوام كامل",
      expected_salary: null,
      willing_to_relocate: "نعم",
    });
    expect(updateUser).toHaveBeenCalledWith({ data: { candidate_profile: null } });
  });

  it("never creates a second profile or replaces saved answers for an existing account", async () => {
    const { writes } = fakeClient({
      profile: { id: "user-1", full_name: "أحمد", phone: null, account_type: "job_seeker" },
      candidate: { ...savedRow, city: "المعلا" },
    });
    await ensureAccountProfile(
      newUser({ account_type: "job_seeker", candidate_profile: registrationToProfileForm(values) }),
    );
    expect(writes).toEqual([]);
  });

  it("fills a profile row that exists but is still empty, without inserting", async () => {
    const { writes } = fakeClient({
      profile: { id: "user-1", full_name: "أحمد", phone: null, account_type: "job_seeker" },
      candidate: savedRow,
    });
    await ensureAccountProfile(
      newUser({ candidate_profile: registrationToProfileForm(values) }),
    );
    expect(writes.map((write) => `${write.kind} ${write.table}`)).toEqual([
      "update candidate_profiles",
    ]);
    expect(writes[0]?.values).not.toHaveProperty("user_id");
  });

  it("keeps only known, valid answers from sign-up metadata", () => {
    expect(readPendingProfile(null)).toBeNull();
    expect(readPendingProfile({ account_type: "admin", user_id: "someone-else" })).toBeNull();
    const pending = readPendingProfile({
      city: "x".repeat(500),
      birth_date: "not-a-date",
      skills: ["محاسبة"],
      user_id: "someone-else",
    });
    expect(pending?.city).toHaveLength(80);
    expect(pending?.birth_date).toBe("");
    expect(pending?.skills).toBe("");
    expect(pending).not.toHaveProperty("user_id");
  });

  it("updates a signed-in seeker's own rows and refuses an employer account", async () => {
    const { writes } = fakeClient({
      profile: { id: "user-1" },
      candidate: { ...savedRow, city: "كريتر" },
    });
    await saveRegistrationForAccount(
      { id: "user-1", full_name: "اسم قديم", phone: null, account_type: "job_seeker" },
      values,
    );
    expect(writes.map((write) => `${write.kind} ${write.table}`)).toEqual([
      "update profiles",
      "update candidate_profiles",
    ]);
    expect(writes[0]?.values).not.toHaveProperty("account_type");

    await expect(
      saveRegistrationForAccount(
        { id: "user-2", full_name: "جهة", phone: null, account_type: "employer" },
        values,
      ),
    ).rejects.toThrow();
    expect(writes).toHaveLength(2);
  });
});
