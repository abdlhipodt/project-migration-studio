<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
## Project rules

- Site sections and shared chrome live in `src/components/site/`; routes only compose them. Why: Header/Footer are reused by every page.
- Navigation items, phone number and WhatsApp links come only from `src/lib/site-content.ts`. Why: contact details must change in one place.
- Links and buttons that act as calls to action use `cta()` from `src/components/site/cta.ts`. Why: one consistent button look.
- Layout is RTL (`<html lang="ar" dir="rtl">`): use logical utilities (`start-*`, `end-*`, `ms-*`, `me-*`, `text-start`), and wrap phone numbers and Latin text in `dir="ltr"`. Why: physical left/right classes break in RTL.
- Brand colors are tokens in `src/styles.css` (`navy`, `blue`, `teal`, `teal-strong` for teal text on light backgrounds). Why: plain teal fails contrast as small text.
- Scroll-in animation uses `Reveal`, which renders content visible on the server. Why: content must never depend on JS to appear.
- Forms split into steps use `useSteppedForm` + `SteppedForm` (`src/components/form/SteppedForm.tsx`) with rules from `src/lib/validation.ts`. Why: one validation and step behaviour for every form.
- Option lists and status ids (governorates, candidate and request statuses) live in `src/lib/domain.ts`. Why: forms, dashboards and the future schema must agree.
- Account areas (`/seeker`, `/employer`, `/admin`) are layout routes on `DashboardShell` and show `EmptyState`, never sample records. Why: no fabricated people or data.
- `/admin` is hidden outside Lovable previews via `getIsPreviewHost` in its `beforeLoad`; replace that gate with real sign-in and roles in the backend stage, never remove it first. Why: staff screens must not reach the public.
- Page metadata comes from `pageHead()` in `src/lib/seo.ts`; account areas pass `noindex`. Why: private areas stay out of search.
- A stepped form shows `DRAFT_NOTICE` until it really submits; other unsaved screens show `NOT_SAVED_NOTICE`. Why: a device draft must never read as sent or backed up.
- Form drafts and their files go through `src/lib/drafts.ts` (IndexedDB, keyed by owner + form id) via the `draftId` option of `useSteppedForm`; a draft is cleared only by `submitThenClear` after a successful send or by the visitor. Why: one draft store, and no data loss on a failed send.
- Never put passwords or other credentials in a draft. Why: drafts sit unencrypted on the device.
- Browser Supabase access goes through the lazy `getSupabaseClient()` in `src/lib/supabase.ts`, whose address and publishable key are constants in that file, with table types in `src/lib/database.types.ts` and preview session storage in `src/lib/preview-auth-storage.ts`; never read `VITE_SUPABASE_*` or `.env` for app data. Why: those would be written by Lovable Cloud and point at a different backend.
- Email authentication state lives in `AuthProvider`; profile creation goes through `ensureAccountProfile` after a trusted `getUser()`, using only the existing account types and never updating an existing account type. Why: confirmation may leave signup without a session, and account type must not become a client-controlled role.
- Seeker registration answers travel as sign-up metadata (`candidate_profile`, via `src/lib/seeker-registration.ts`) and `ensureAccountProfile` writes them once, only into a missing or empty row. Why: no row can be written before email confirmation, and saved data must not be replaced.
- Web fonts load from Google Fonts through `<link>` tags in `src/routes/__root.tsx`, not from `@fontsource` CSS imports. Why: font files referenced from imported package CSS returned 404 in the dev server.
- The backend is the owner's existing external Supabase project; never run migrations, change its schema or policies, or move data or accounts to Lovable Cloud. Why: the owner keeps their live database and users there.
