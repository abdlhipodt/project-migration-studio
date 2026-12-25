-- JISR: extra job seeker fields + private document storage.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Additive only: it adds columns, one new table, one private bucket and new policies.
-- It does not drop, rename or rewrite any existing table, row, policy or account.
-- Safe to run again: every step checks whether it was already applied.
-- Everything runs in one transaction: if any step fails, nothing is changed.

begin;

-- 1. New optional answers on the existing candidate profile. Existing rows keep all their
--    data; the new columns start empty (null) for them.
alter table public.candidate_profiles
  add column if not exists institution text,
  add column if not exists qualification text,
  add column if not exists work_type text,
  add column if not exists expected_salary text,
  add column if not exists willing_to_relocate text;

-- Needed only if this table uses column-level grants; harmless otherwise. The existing
-- owner-only row policies of candidate_profiles already cover the new columns.
grant select (institution, qualification, work_type, expected_salary, willing_to_relocate),
      insert (institution, qualification, work_type, expected_salary, willing_to_relocate),
      update (institution, qualification, work_type, expected_salary, willing_to_relocate)
  on public.candidate_profiles to authenticated;

-- 2. One row per uploaded file, tied to the account that owns it.
create table if not exists public.candidate_documents (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('cv', 'certificate', 'training_certificate', 'photo')),
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null
    check (mime_type in ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at timestamptz not null default now()
);

create index if not exists candidate_documents_candidate_id_idx
  on public.candidate_documents (candidate_id);

alter table public.candidate_documents enable row level security;

revoke all on public.candidate_documents from anon;
grant select, insert, delete on public.candidate_documents to authenticated;

drop policy if exists "candidate_documents_select_own" on public.candidate_documents;
create policy "candidate_documents_select_own"
  on public.candidate_documents for select to authenticated
  using (candidate_id = (select auth.uid()));

drop policy if exists "candidate_documents_insert_own" on public.candidate_documents;
create policy "candidate_documents_insert_own"
  on public.candidate_documents for insert to authenticated
  with check (
    candidate_id = (select auth.uid())
    and storage_path like (select auth.uid())::text || '/%'
    and exists (
      select 1 from public.candidate_profiles cp where cp.user_id = (select auth.uid())
    )
  );

drop policy if exists "candidate_documents_delete_own" on public.candidate_documents;
create policy "candidate_documents_delete_own"
  on public.candidate_documents for delete to authenticated
  using (candidate_id = (select auth.uid()));

-- No update policy on purpose: a document row is added or removed, never edited.

-- 3. Private bucket. Files are reachable only through short-lived signed links that the
--    owner's own session can create. It is never public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'candidate-documents',
  'candidate-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set public = false;

-- 4. File access: each candidate only inside the folder named after their own account id.
drop policy if exists "candidate_documents_files_select_own" on storage.objects;
create policy "candidate_documents_files_select_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'candidate-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "candidate_documents_files_insert_own" on storage.objects;
create policy "candidate_documents_files_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'candidate-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.candidate_profiles cp where cp.user_id = (select auth.uid())
    )
  );

drop policy if exists "candidate_documents_files_delete_own" on storage.objects;
create policy "candidate_documents_files_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'candidate-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

commit;

-- Make the API see the new columns and table immediately.
notify pgrst, 'reload schema';

-- Check: expect 5 new columns, the bucket with public = false, and 6 policies.
select 'new columns' as item, count(*)::text as value
  from information_schema.columns
 where table_schema = 'public' and table_name = 'candidate_profiles'
   and column_name in ('institution', 'qualification', 'work_type', 'expected_salary', 'willing_to_relocate')
union all
select 'bucket is public', public::text from storage.buckets where id = 'candidate-documents'
union all
select 'policies', count(*)::text from pg_policies
 where policyname like 'candidate_documents_%';
