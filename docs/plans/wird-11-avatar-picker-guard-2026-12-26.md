# Plan — WIRD-11 avatar picker guard and safe local validation

Date: 2026-12-26
Base/main: `eecefafb79cd434c9e4403f9e1b955277584fec9`
Branch: `fix/wird-11-avatar-picker-guard-2026-12-26`
Target: WIRD-11 (avatar upload/save/reload)
Scope: narrow authenticated-app input guard and regression coverage; no production upload or storage writes.

## Inspection before implementation
- The existing profile-media helper authenticates with Supabase, accepts only JPEG/PNG/WebP/AVIF, caps files at 3 MiB, uploads to the private per-user `profile-media` path, updates the authenticated profile reference, then returns a one-hour signed URL.
- Existing recovery tests cover helper ordering and account-bound signed URL refresh, but the actual file input currently advertises `image/*`, which offers unsupported formats to users and relies on the helper to reject them after selection.
- The profile-media bucket is private. Existing RLS policies scope reads/writes to the authenticated user's folder. Bucket metadata currently has no MIME/size constraints; changing production storage configuration is out of scope.

## Implementation
1. Restrict the browser file picker to the same four MIME types accepted by the upload helper.
2. Add a clear, accessible 3 MiB picker-level validation before calling the upload helper; retain helper validation as the authoritative second guard.
3. Preserve cancellation behavior, clear the input value so the same file can be reselected, and keep upload errors generic and localized.
4. Add regression assertions for exact picker MIME allowlist, file-size boundary, cancellation, and no upload invocation on invalid selection.

## Verification
- Run the existing dependency-free Node test suite, app validation and build.
- Run the live production workflow in read-only mode only; do not select/upload a real image or write/delete production storage/profile data.
- Capture authenticated 390/1440 UI evidence for the profile picker/validation surface if the existing read-only flow supports it.
- Do not claim WIRD-11 PROVEN: end-to-end upload/save/reload requires an authorized test account/storage write, which is explicitly prohibited in this task. Keep WIRD-11 PARTIAL until a non-production writable test environment or explicit owner-approved test write is available.

## Fixed constraints
- Public landing page unchanged; mascot remains authenticated-app-only.
- Nusuk remains the UI/UX reference; no parity sign-off.
- Existing forms remain Bottom Sheets; admin plan pricing remains dynamically sourced.
- No production writes/deletes, schema/RLS changes, secret changes, account/session mutations, or data cleanup.
- #14/#28 remain PARTIAL; PR #200 untouched.
- One branch/one PR; same-head required checks must be SUCCESS before merge; verify deploy and live read-only evidence before deleting branch.
