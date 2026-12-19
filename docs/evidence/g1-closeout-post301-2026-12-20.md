# G1 post-#301 release evidence — 2026-12-20

Repository: `AbdullahOmaar/quran-academy`
Merged main SHA: `af60b6df679843f95db10d59ff356d00321c32d3`
PR: #301 — merged
PR #200: open and untouched.

## Merge, deployment and exact live bundle

- PR #301 merged with all required checks green.
- Automatic Cloudflare Pages deployment run: `50550173308` — SUCCESS.
- Production URL: `https://wirdacademy.pages.dev`.
- Production bundle: `/assets/index-DMjE2B0A.js`.
- The deployed Pages artifact reports the exact commit SHA and the expected `index.html` and hashed JS/CSS assets.
- Production bundle parity and HTTP checks passed in post-deploy workflow `50550463469`.

## Post-deploy role, route and Bottom Sheet proof

Workflow: `50550463469` — SUCCESS.
Artifact: `live-production-role-mushaf`, ID `17334483674`.

- Student, teacher and admin role captures passed at 390px and 1440px.
- All visible role routes passed at both widths.
- Interactive Bottom Sheet audit passed at both widths; persistent bottom navigation remained visible.
- A fresh authenticated proof class was scheduled through the existing UI. The workflow observed the matching `session.schedule` operation receipt as `applied` and verified normalized session readback.
- Teacher/student attendance, recitation assessment, homework assignment, and student homework RLS readback passed.
- Teacher/student Quran word-position sync passed across independent authenticated sessions; the same word remained selected after reload and recovered after student offline/reconnect.
- The live artifact records the teacher lesson-start action as `coming_soon`; this is the intended designed unavailable state, not a raw error.
- The admin pricing probe was an unchanged-value round trip only. No price/package value was changed.
- The fresh proof class and linked records were left intact; no deletion was attempted.

## Main build and local fixture proof

Workflow: `50550173284` — SUCCESS.
Artifact: `responsive-profile-visual-proof`, ID `17335157640`.

- `npm run build` and full `npm run check` passed.
- Full student→teacher→admin seeded journey passed.
- WCAG 2.1 A/AA audit passed after correcting the light-theme `--muted` source token.
- 390px Arabic/English × light/dark matrix passed.
- 1440px English role matrix and drawer geometry passed.
- Teacher calendar metadata checks passed.
- Artifact upload completed.

The seeded browser journey is local fixture evidence; it is not substituted for the separate authenticated production proof above.

## Additional pre-merge checks

- Exact PR #301 head checks: `validate`, `build`, `GitGuardian Security Checks`, and `live-production-qa` all SUCCESS before merge.
- The role journey and live production tests cover authenticated roles, but direct HTTP invocation/authentication of the OS-207 Edge Function is not inferred from an applied operation receipt.
- The current live Quran word-position proof is a Realtime sync proof; it is not mislabeled as normalized OS-207 two-device read-after-write.

## Resolved / remaining issues

- #269 closed after the exact live 390px/1440px role-route and drawer evidence.
- #36 remains open for the next batch: the audit classifies learner/Quran/name data correctly, but internal WIRD-051 owner-gate copy still appears in the learning UI and must be removed.
- #52 remains open: direct OS-207 Edge Function HTTP auth/401 and HTTP retry/lease proof, normalized two-device read-after-write, and authenticated Storage isolation remain NOT PROVEN.
- Error notebook source contracts and student private-note denial exist; the next batch adds the missing assigned-teacher/admin positive RLS behavior and local UI journey.
- Daily exercise source contracts and ordinary homework readback exist; a distinct local “last mistake → derived daily exercise → teacher assignment → student completion” journey remains to be added.
- No hosted Supabase schema/migration/secret/account/storage changes were made as part of this evidence refresh. Owner-controlled worker secret and other remaining owner gates stay untouched.
