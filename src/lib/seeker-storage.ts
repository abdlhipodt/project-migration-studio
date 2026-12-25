import { getSupabaseClient } from "@/lib/supabase";

/**
 * What the existing database can store for a job seeker. The extra profile columns and the
 * documents table are added by docs/supabase/001_candidate_fields_and_documents.sql, which the
 * owner runs; until then the app keeps working with the original columns only.
 */
export type SeekerStorage = { fields: boolean; documents: boolean };

export const EXTRA_PROFILE_COLUMNS =
  "institution, qualification, work_type, expected_salary, willing_to_relocate";

/** Postgres and PostgREST codes for a column or table that does not exist. */
const MISSING = new Set(["42703", "42P01", "PGRST204", "PGRST205"]);

let known: SeekerStorage | undefined;
let pending: Promise<SeekerStorage> | undefined;

function exists(error: { code?: string } | null) {
  if (!error) return true;
  if (error.code && MISSING.has(error.code)) return false;
  // "Permission denied" still proves the column or table is there (a signed-out visitor).
  if (error.code === "42501") return true;
  throw error;
}

/** Asks the database once per page load. A failed check is not remembered. */
export function getSeekerStorage(): Promise<SeekerStorage> {
  if (known) return Promise.resolve(known);
  pending ??= (async () => {
    const client = getSupabaseClient();
    const [fields, documents] = await Promise.all([
      client.from("candidate_profiles").select(EXTRA_PROFILE_COLUMNS).limit(0),
      client.from("candidate_documents").select("id").limit(0),
    ]);
    known = { fields: exists(fields.error), documents: exists(documents.error) };
    return known;
  })();
  pending.catch(() => {
    pending = undefined;
  });
  return pending;
}

/** The answer of the last successful check, if one has finished. */
export function knownSeekerStorage() {
  return known;
}

/** For tests: sets or forgets the remembered answer. */
export function resetSeekerStorage(value?: SeekerStorage) {
  known = value;
  pending = undefined;
}
