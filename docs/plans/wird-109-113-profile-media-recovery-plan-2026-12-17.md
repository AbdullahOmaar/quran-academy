# WIRD-109..113 — Account profile media privacy and recovery

Status: plan-first; implementation not started in this commit.
Base: `main` at `5dde7eff12de44e851488e28ff0132752cb7df12`.
Source: Issue #221 plan/comment trail, `docs/os-remaining-groups-audit.md`, `docs/profile-account-media-status.md`, current `apps/web/src/App.tsx`, current `apps/web/src/lib/sync.tsx`, and `docs/ui-ux-reference-nusuk.md`.

These WIRD labels are provisional internal sequencing labels only. The canonical Ous/PGOS task ledger and original item-17/admin acceptance are not available in the inspected repository evidence. This batch does not claim to complete that unknown task.

## 1. Audit findings

- The residual audit identifies profile/admin item 17: profile name/bio have local per-user state; avatar/cover work must converge on one account media implementation; the original full acceptance and admin-specific requirements are not available.
- The profile media status document describes private account-scoped avatar/cover storage, object-path-only profile references, signed URLs, supported image types, and a 3 MiB limit. It explicitly records that signed URLs expire after one hour and there is no renewal while a tab remains open.
- Current `App.tsx` loads the avatar when `user.authUserId` changes and dispatches a user-scoped avatar update event. The exact current profile route and any cover controls must be rechecked before editing.
- Current `sync.tsx` derives the media folder from the authenticated Supabase user, accepts JPG/PNG/WEBP/AVIF up to 3 MiB, uploads to the private `profile-media` bucket, persists only the object path to `profiles`, and returns a 60-minute signed URL.
- Current Nusuk reference requires the real account photo in the app bar/drawer/profile, a coherent accessible drawer, and responsive 390px review. Keep Wird brand identity.

## 2. Included work packages

### WIRD-109 — account-switch privacy
- Reset avatar display, loading and error state immediately when authenticated account identity changes.
- Ignore stale asynchronous responses from the previous account.
- Keep media ownership keyed to `authUserId`; never substitute student/teacher domain-person IDs.

### WIRD-110 — signed-URL recovery
- Address the documented one-hour expiry for a still-open tab.
- Refresh the current account's signed URL on a safe lifecycle boundary (for example, app resume/visibility) or before expiry.
- Deduplicate concurrent refreshes; cancel/ignore stale account responses.
- No broad polling loop or new storage mechanism.

### WIRD-111 — truthful upload outcomes
- Audit the existing avatar upload path and its UI states. The current profile route has no cover upload/load call site; do not add a cover UI without a source-backed existing flow or owner approval.
- Preserve current private paths, MIME allowlist and 3 MiB limit.
- Never display success if profile-path persistence or signed-URL creation fails.
- Clean up an orphaned uploaded object only if the existing API and Storage policy safely permit it; otherwise record the exact limitation without broadening permissions.
- Keep errors localized and non-technical.

### WIRD-112 — identity consistency
- Verify the same current account avatar is used by the app bar, drawer, role profile and existing profile/social identity.
- Reuse existing components and events; no duplicate avatar state/store.
- Do not infer missing admin-profile requirements or change social/video visibility.

### WIRD-113 — regression and responsive evidence
- Add focused contracts for account switch, stale response, URL refresh, MIME/size rejection, failed upload and identity consistency.
- Run existing role/profile browser journeys at 390px in Arabic/English and light/dark, plus a 1440px spot check.
- Confirm no horizontal overflow, runtime errors, or stale prior-account image.
- Any compact edit form remains a Bottom Sheet above the persistent bottom navigation with internal scroll; crowded flows remain dedicated pages.

## 3. Acceptance gates

- Exact-head validate, build, GitGuardian and full role/profile browser suite are green.
- Tests prove account A's media cannot remain visible after switching to account B and that late account-A responses are ignored.
- Signed URL refresh uses only the currently authenticated account and recovers after tab resume/expiry.
- Upload success is shown only after the profile reference and display URL are confirmed.
- 390px role/profile evidence preserves the existing Nusuk-aligned Wird shell, persistent bottom navigation and Bottom Sheet geometry; 1440px spot check passes.
- After merge: automatic Pages deployment only, exact merged SHA/deployment parity, and live 390px checks. Fixture evidence and authenticated live proof are reported separately.

## 4. Explicit exclusions and owner gates

- No SQL/migration, RLS/policy change, hosted Supabase mutation, Storage bucket change, auth account/secret operation, or live cross-account test in this batch.
- No new profile/admin feature based on missing item-17 acceptance; no profile privacy policy change.
- No changes to finance, payments, notifications, guardian role, pricing, Quran corpus, or public social behavior.
- If a prerequisite needs an owner policy decision, mark only that sub-item `BLOCKED-OWNER — Abdullah Omar` and continue independent client/test work.

## 5. Fixed execution rules

- One branch and one PR only; no stacked PRs or second writer. This branch is the sole next batch.
- Plan file is the first commit. Re-audit the exact current source before implementation.
- Nusuk remains the ready-made UI/UX reference; reuse existing Wird shell/components, no redesign from scratch.
- PR #200 remains untouched. PR #223/#224 remain closed.
- No web/search tools. No manual deployment. Cloudflare Pages automatic deployment stays enabled.
- No Supabase operation is included; if any separately authorized narrow Supabase card is later required, Allow once only on `xcgyepborwglivrmyyto`.
