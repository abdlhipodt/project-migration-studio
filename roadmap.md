# Roadmap

Phase: Launch authentication repair and verification — in progress
- [x] Install `@supabase/supabase-js` with Bun and add a lazy central client
- [x] Move the code into this Lovable project and keep the existing Supabase project as the backend
- [x] Verify the live connection and IndexedDB drafts
- [ ] Reproduce and fix the incorrect incomplete-account state for existing profiles
- [ ] Verify email sign-up and sign-in for job seekers and employers using the existing tables and policies
- [ ] Verify password recovery, session persistence, Arabic errors, protected pages and dashboard sign-out
- [ ] Add the approved database protection that keeps `account_type` unchanged after profile creation (not confirmed on the existing database)
- [ ] Audit admin access without granting administrator privileges to public accounts
- [ ] Test IndexedDB drafts, the production build and the published Cloudflare site

Waits on the user
- [ ] Add this project's preview address to Redirect URLs in the Supabase dashboard
- [ ] A sign-in test for the existing user requires that user's password or a completed recovery flow
- [ ] Phone sign-up: enable an external SMS provider and Supabase Phone Auth
- [ ] Backend stage: detailed profile/request submission and private file storage
- [ ] Real admin roles require a separate protected role table and approved database migration
- [ ] Real email, office address and final legal wording for the privacy and terms pages
- [ ] Publishing the repaired site to the external Cloudflare deployment
