import { CANDIDATE_STATUSES } from "@/lib/domain";
import type { Tables, TablesUpdate } from "@/lib/database.types";
import { getSeekerStorage, knownSeekerStorage } from "@/lib/seeker-storage";
import { getSupabaseClient } from "@/lib/supabase";
import { isValidBirthDate, type FieldRule } from "@/lib/validation";

export type CandidateProfile = Tables<"candidate_profiles">;
export type CandidateReferral = Pick<Tables<"candidate_referrals">, "id" | "status" | "created_at">;

/** The candidate_profiles columns a seeker fills in; completion is counted from these only. */
export const PROFILE_FIELDS = [
  "birth_date",
  "governorate",
  "city",
  "education",
  "specialization",
  "institution",
  "qualification",
  "experience",
  "skills",
  "desired_field",
  "desired_location",
  "work_type",
  "expected_salary",
  "willing_to_relocate",
  "bio",
] as const satisfies readonly (keyof CandidateProfile)[];

/** Columns added by docs/supabase/001_candidate_fields_and_documents.sql. */
export const EXTRA_PROFILE_FIELDS = [
  "institution",
  "qualification",
  "work_type",
  "expected_salary",
  "willing_to_relocate",
] as const satisfies readonly (typeof PROFILE_FIELDS)[number][];

const NO_EXTRAS = {
  institution: null,
  qualification: null,
  work_type: null,
  expected_salary: null,
  willing_to_relocate: null,
};

function isExtra(field: string) {
  return (EXTRA_PROFILE_FIELDS as readonly string[]).includes(field);
}

/** The profile fields the database can hold right now. */
export function activeProfileFields() {
  return knownSeekerStorage()?.fields === false
    ? PROFILE_FIELDS.filter((field) => !isExtra(field))
    : PROFILE_FIELDS;
}

function isFilled(value: string | string[] | null | undefined) {
  if (value === null || value === undefined) return false;
  return typeof value === "string" ? value.trim().length > 0 : value.some((item) => item.trim());
}

/** Share of the real profile fields that hold a value. Nothing is estimated. */
export function profileCompletion(profile: CandidateProfile) {
  const fields = activeProfileFields();
  const filled = fields.filter((field) => isFilled(profile[field])).length;
  const total = fields.length;
  return { filled, total, percent: Math.round((filled / total) * 100) };
}

/** Arabic label for a stored status id; an id the app does not know is shown as stored. */
export function statusLabel(status: string) {
  return CANDIDATE_STATUSES.find((item) => item.id === status)?.label ?? status;
}

export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar", { dateStyle: "long" }).format(date);
}

const BASE_PROFILE_COLUMNS =
  "user_id, birth_date, governorate, city, education, specialization, experience, skills, desired_field, desired_location, bio, updated_at";
export const PROFILE_COLUMNS =
  "user_id, birth_date, governorate, city, education, specialization, institution, qualification, experience, skills, desired_field, desired_location, work_type, expected_salary, willing_to_relocate, bio, updated_at";

/** Read-only: returns the signed-in seeker's row, or null when none exists. Never inserts. */
export async function fetchCandidateProfile(userId: string): Promise<CandidateProfile | null> {
  const { fields } = await getSeekerStorage();
  const table = getSupabaseClient().from("candidate_profiles");
  if (fields) {
    const { data, error } = await table.select(PROFILE_COLUMNS).eq("user_id", userId).maybeSingle();
    if (error) throw error;
    return data;
  }
  const { data, error } = await table
    .select(BASE_PROFILE_COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? { ...data, ...NO_EXTRAS } : null;
}

/** Read-only: referrals of the signed-in seeker, newest first. */
export async function fetchCandidateReferrals(userId: string): Promise<CandidateReferral[]> {
  const { data, error } = await getSupabaseClient()
    .from("candidate_referrals")
    .select("id, status, created_at")
    .eq("candidate_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
}

/** The editable candidate_profiles columns as form text. `user_id` and `updated_at` are never typed in. */
export type ProfileFormValues = Record<(typeof PROFILE_FIELDS)[number], string>;

/** Same required fields and limits as the seeker registration form. */
export const PROFILE_FORM_RULES: Partial<Record<keyof ProfileFormValues, FieldRule>> = {
  birth_date: { required: true, kind: "birthDate" },
  governorate: { required: true },
  city: { required: true, maxLength: 80 },
  education: { required: true },
  specialization: { maxLength: 120 },
  institution: { maxLength: 160 },
  qualification: { maxLength: 160 },
  expected_salary: { maxLength: 80 },
  experience: { required: true },
  skills: { required: true, maxLength: 600 },
  desired_field: { required: true, maxLength: 300 },
  desired_location: { maxLength: 120 },
  bio: { maxLength: 1000 },
};

export function parseSkills(value: string) {
  const items = value.split(/[,،؛;\n]/).map((item) => item.trim());
  return [...new Set(items.filter(Boolean))];
}

/** Saved row to form text; skills become one comma-separated line. */
export function profileToForm(profile: CandidateProfile): ProfileFormValues {
  return {
    birth_date: profile.birth_date ?? "",
    governorate: profile.governorate ?? "",
    city: profile.city ?? "",
    education: profile.education ?? "",
    specialization: profile.specialization ?? "",
    institution: profile.institution ?? "",
    qualification: profile.qualification ?? "",
    experience: profile.experience ?? "",
    skills: parseSkills((profile.skills ?? []).join("،")).join("، "),
    desired_field: profile.desired_field ?? "",
    desired_location: profile.desired_location ?? "",
    work_type: profile.work_type ?? "",
    expected_salary: profile.expected_salary ?? "",
    willing_to_relocate: profile.willing_to_relocate ?? "",
    bio: profile.bio ?? "",
  };
}

/**
 * Form text to column values: trimmed, with an empty field stored as null. Never includes
 * user_id. `withExtras: false` leaves out the columns an un-upgraded database does not have.
 */
export function formToProfileUpdate(values: ProfileFormValues, withExtras = true) {
  const text = (value: string) => value.trim() || null;
  const skills = parseSkills(values.skills);
  const extras = {
    institution: text(values.institution),
    qualification: text(values.qualification),
    work_type: text(values.work_type),
    expected_salary: text(values.expected_salary),
    willing_to_relocate: text(values.willing_to_relocate),
  } satisfies TablesUpdate<"candidate_profiles">;
  return {
    birth_date: text(values.birth_date),
    governorate: text(values.governorate),
    city: text(values.city),
    education: text(values.education),
    specialization: text(values.specialization),
    experience: text(values.experience),
    skills: skills.length ? skills : null,
    desired_field: text(values.desired_field),
    desired_location: text(values.desired_location),
    bio: text(values.bio),
    ...(withExtras ? extras : {}),
  } satisfies TablesUpdate<"candidate_profiles">;
}

/**
 * Updates the signed-in seeker's existing row only. It never inserts: when no row matches,
 * it fails with PROFILE_NOT_FOUND instead of creating a second profile.
 */
export async function updateCandidateProfile(
  userId: string,
  values: ProfileFormValues,
): Promise<CandidateProfile> {
  if (!userId) throw new Error("PROFILE_NOT_FOUND");
  const { fields } = await getSeekerStorage();
  const change = getSupabaseClient()
    .from("candidate_profiles")
    .update({ ...formToProfileUpdate(values, fields), updated_at: new Date().toISOString() })
    .eq("user_id", userId);
  if (fields) {
    const { data, error } = await change.select(PROFILE_COLUMNS).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("PROFILE_NOT_FOUND");
    return data;
  }
  const { data, error } = await change.select(BASE_PROFILE_COLUMNS).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("PROFILE_NOT_FOUND");
  return { ...data, ...NO_EXTRAS };
}

/** The registration answers that have a column in candidate_profiles. */
export type RegistrationProfileInput = Record<
  | "birthDate"
  | "governorate"
  | "city"
  | "educationLevel"
  | "specialization"
  | "institution"
  | "qualification"
  | "experience"
  | "skills"
  | "fields"
  | "workPlace"
  | "workType"
  | "salary"
  | "relocation"
  | "bio",
  string
>;

/** Registration answers under their column names. Answers without a column are not included. */
export function registrationToProfileForm(values: RegistrationProfileInput): ProfileFormValues {
  return {
    birth_date: values.birthDate,
    governorate: values.governorate,
    city: values.city,
    education: values.educationLevel,
    specialization: values.specialization,
    institution: values.institution,
    qualification: values.qualification,
    experience: values.experience,
    skills: values.skills,
    desired_field: values.fields,
    desired_location: values.workPlace,
    work_type: values.workType,
    expected_salary: values.salary,
    willing_to_relocate: values.relocation,
    bio: values.bio,
  };
}

const PENDING_MAX_LENGTH = 1000;

/**
 * Reads registration details that waited in sign-up metadata for the first sign-in. The account
 * owner can write that metadata, so only known text fields are kept, cut to the form's limits.
 */
export function readPendingProfile(value: unknown): ProfileFormValues | null {
  if (typeof value !== "object" || value === null) return null;
  const source = value as Record<string, unknown>;
  const result = Object.fromEntries(PROFILE_FIELDS.map((field) => [field, ""])) as ProfileFormValues;
  for (const field of PROFILE_FIELDS) {
    const raw = source[field];
    if (typeof raw !== "string") continue;
    const limit = PROFILE_FORM_RULES[field]?.maxLength ?? PENDING_MAX_LENGTH;
    result[field] = raw.trim().slice(0, limit);
  }
  if (result.birth_date && !isValidBirthDate(result.birth_date)) result.birth_date = "";
  return PROFILE_FIELDS.some((field) => result[field]) ? result : null;
}
