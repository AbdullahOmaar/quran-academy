# Profile and admin — durable account media (known slice only)

Status: implementation in progress; PR is Draft and stacked on OS-206.

## Implemented
- Uses authenticated Supabase account identity (auth.getUser()), not the app's student/teacher domain-person ID, to scope uploads.
- Stores avatar and cover objects in the private profile-media Storage bucket under user-id/avatar.ext and user-id/cover.ext.
- Persists only object paths in quran_academy.profiles.avatar_path and cover_path.
- Uses short-lived signed URLs when displaying private objects.
- Restricts Storage object read/insert/update/delete policies to the caller's own first-level folder.
- Enforces JPG/PNG/WEBP/AVIF and a 3 MiB client limit; bucket limit is 3 MiB.
- Connects avatar display in app bar, drawer, teacher/student profile, and profile-post identity; connects cover image to persistent upload/load rather than an ephemeral blob URL.
- Keeps a neutral profile icon when no uploaded avatar exists.

## Evidence / limitations
- No hosted Supabase Project Ref or academy ID was supplied. No migration has been applied to a hosted project and no upload has been made to a live account.
- Storage bucket/policies are installed by the migration only when Supabase Storage system tables exist. The lightweight PostgreSQL CI environment does not expose Storage tables, so CI can validate the profile schema and client contracts but cannot prove live Storage policy behavior.
- Signed URLs expire after one hour and are refreshed on profile/app load. A still-open tab can need a refresh after expiry; no background URL renewal is implemented yet.
- The existing source of record does not include the original acceptance text for item 17. This PR deliberately limits itself to the documented gap (durable account avatar + cover, displayed in the shell/profile) and does not claim the full profile/admin task complete.
- Admin-specific acceptance beyond this account-media slice is unknown and not inferred.

No task is closed. No merge, deployment, or hosted migration is performed without owner approval and the confirmed academy project.


Latest CI correction: the first TypeScript failure was an unused local type and has been removed in commit 831d77c. The next exact-head run must confirm this correction before considering the build validated.


Main reconciliation: merged main d48585f as a second parent without force-push in c96a7ce. The top-bar avatar now links to the active role profile; app-bar controls are ordered profile photo, notifications, language, then menu in RTL reading order. Exact-head CI must be rerun after this correction.


Latest live main reconciliation: bb5f113 (PR #12 default-avatar update) is included as a second parent without force-push or dropping the workstream commits. Exact-head CI must be checked again after this reconciliation.


CI repair follow-up: updated the menu smoke assertion to match the actual app-topbar `mobile-toggle` control. The previous failure was an obsolete selector, not a product defect. Exact-head CI and 390px screenshot artifact are pending on this commit.
