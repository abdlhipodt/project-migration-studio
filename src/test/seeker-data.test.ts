import { beforeEach, describe, expect, it, vi } from "vitest";

import { profileCompletion, statusLabel, type CandidateProfile } from "@/lib/seeker-data";
import { resetSeekerStorage } from "@/lib/seeker-storage";

vi.mock("@/lib/supabase", () => ({ getSupabaseClient: vi.fn() }));

const empty: CandidateProfile = {
  user_id: "user-1",
  updated_at: "2026-12-17T20:42:18Z",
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

beforeEach(() => resetSeekerStorage({ fields: true, documents: true }));

describe("seeker dashboard data", () => {
  it("counts only real filled profile fields, so an empty record is 0%", () => {
    expect(profileCompletion(empty)).toEqual({ filled: 0, total: 15, percent: 0 });
    expect(profileCompletion({ ...empty, city: "  ", skills: [] }).filled).toBe(0);
    expect(
      profileCompletion({
        ...empty,
        governorate: "صنعاء",
        education: "بكالوريوس",
        skills: ["محاسبة"],
      }),
    ).toEqual({ filled: 3, total: 15, percent: 20 });
  });

  it("shows a stored status the app does not know as stored, without guessing", () => {
    expect(statusLabel("referred")).toBe("أُحيل إلى صاحب عمل");
    expect(statusLabel("something_else")).toBe("something_else");
  });
});

describe("editing the professional profile", () => {
  it("loads the saved row into the form and writes back only real columns", async () => {
    const { formToProfileUpdate, profileToForm, PROFILE_FORM_RULES } =
      await import("@/lib/seeker-data");
    const { validateFields } = await import("@/lib/validation");
    const { PROFILE_FIELDS } = await import("@/lib/seeker-data");

    const form = profileToForm({ ...empty, city: "كريتر", skills: ["محاسبة", "إكسل"] });
    expect(form.city).toBe("كريتر");
    expect(form.skills).toBe("محاسبة، إكسل");

    const update = formToProfileUpdate({ ...form, skills: " محاسبة, إكسل ،محاسبة\n", bio: "  " });
    expect(update.skills).toEqual(["محاسبة", "إكسل"]);
    expect(update.bio).toBeNull();
    expect(Object.keys(update).sort()).toEqual([...PROFILE_FIELDS].sort());
    expect(update).not.toHaveProperty("user_id");

    const errors = validateFields(profileToForm(empty), PROFILE_FORM_RULES, PROFILE_FIELDS);
    expect(Object.keys(errors).sort()).toEqual(
      [
        "birth_date",
        "city",
        "desired_field",
        "education",
        "experience",
        "governorate",
        "skills",
      ].sort(),
    );
  });

  it("updates only the signed-in user's row and never inserts", async () => {
    const { getSupabaseClient } = await import("@/lib/supabase");
    const { updateCandidateProfile, profileToForm } = await import("@/lib/seeker-data");
    const row = { ...empty, city: "كريتر" };
    const maybeSingle = vi.fn().mockResolvedValueOnce({ data: row, error: null });
    const select = vi.fn(() => ({ maybeSingle }));
    const eq = vi.fn(() => ({ select }));
    const update = vi.fn((_values: Record<string, unknown>) => ({ eq }));
    const insert = vi.fn();
    const upsert = vi.fn();
    const from = vi.fn(() => ({ update, insert, upsert }));
    vi.mocked(getSupabaseClient).mockReturnValue({ from } as never);

    await expect(updateCandidateProfile("user-1", profileToForm(row))).resolves.toEqual(row);
    expect(from).toHaveBeenCalledWith("candidate_profiles");
    expect(eq).toHaveBeenCalledWith("user_id", "user-1");
    expect(update.mock.calls[0]?.[0]).not.toHaveProperty("user_id");
    expect(insert).not.toHaveBeenCalled();
    expect(upsert).not.toHaveBeenCalled();

    maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    await expect(updateCandidateProfile("user-1", profileToForm(row))).rejects.toThrow(
      "PROFILE_NOT_FOUND",
    );
    expect(insert).not.toHaveBeenCalled();
  });
});
