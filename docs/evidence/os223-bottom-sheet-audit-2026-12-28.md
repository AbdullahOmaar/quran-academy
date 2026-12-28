# OS-223 Bottom Sheet audit — 2026-12-28

## Scope and evidence classification
Repository: `AbdullahOmaar/quran-academy`  
Inspected baseline: `c742f5799b6ce492411b67f0918e2875f79a4622`  
Standard: short forms open as Bottom Sheets from below the persistent mobile navigation; the navigation remains visible and pressable; content scrolls internally; genuinely crowded editors remain dedicated pages. Existing Nusuk-aligned components and the shared Wird sheet system are reused.

This is a **source inspection ledger**, not a claim of a live authenticated role audit. Live evidence is kept separate in the PR's `live-production-qa` run and its artifacts. No production login, write, delete, or `LIVE_DEMO_*` path is used.

## Form inventory

| File / surface | Inspected forms and presentation | Source-level result |
|---|---|---|
| `apps/web/src/App.tsx` | Login and password recovery are full-page routes; profile editing is a portal-based `.profile-edit-bottom-sheet`; profile social post/video/playlist, student postponement, journal entry, person/group/class, notification, invoice and certificate editors use `details.form-disclosure`; post-class assessment explicitly opts into a sheet; teacher availability is a dedicated page; teacher rating uses the lesson sheet. | No inline short modal editor found. Full-page auth/availability surfaces are intentional. |
| `apps/web/src/LearningModulesPage.tsx` | Contest creation/cancellation/review, homework assignment/submission/review, and periodic report forms are disclosures marked as sheets. The audio-recitation editor is marked `page`. | Short flows use sheets; the longer audio editor uses a dedicated page. |
| `apps/web/src/LearningLoopPanel.tsx` | Daily exercise approval, teacher/admin learning plan, recitation-error, homework, submission/review, and periodic report forms use portal disclosures; the admin learning plan is a dedicated page because it is crowded. | **One violation found:** the short admin academy-default daily amount form was rendered inline in the Memorization & revision section. It has only amount, unit, and save controls. |
| `apps/web/src/AdminOperationsCenter.tsx` | Manual receipt, reversal, and certificate-template forms sit inside sheet disclosures and their `.panel` scroll surface; CSV import preview is also disclosure-contained. | No inline short form found. |
| `apps/web/src/PlansAdmin.tsx` | Admin plan create/edit uses the shared forced sheet. | Correct sheet reuse; no new component. |
| `apps/web/src/PublicSiteSections.tsx` | Public contact/level-assessment form uses a portal-based `.profile-edit-bottom-sheet`. | Existing custom sheet; public landing implementation was not changed. |
| `apps/web/src/SessionRecitationErrorForm.tsx` | Recitation error form is rendered in a portal disclosure marked as a sheet. | Correct existing sheet pattern. |
| `apps/web/src/main.tsx` + `apps/web/src/bottom-sheet-standard.css` | Shared policy chooses sheet for compact forms and page for crowded forms; sheet CSS bounds the overlay above the nav, uses internal overflow/contained overscroll, and keeps mobile navigation visible/hit-testable for sheet presentation. | Existing shared OS-223 mechanism reused unchanged. |

Persistent login/recovery pages and the chat composer are not overlay-form candidates: they are their own route or persistent interaction surface. The weekly teacher-availability page and crowded admin plan/audio editors intentionally remain dedicated pages.

## Confirmed violation and correction

- **Evidence file:** `apps/web/src/LearningLoopPanel.tsx`, Memorization & revision section, the `user.role==='admin'&&<form onSubmit={saveDefault}...` block.
- **Before:** the form appeared directly in the section with no disclosure/sheet wrapper.
- **Correction:** retain the existing `saveDefault` handler, amount/unit fields, busy state and current-setting summary; place only the editor inside a closed-by-default `details.form-disclosure` with `data-os223-presentation="sheet"` and `data-os223-force-sheet="true"`. Current setting remains visible outside the closed sheet.
- **Regression test:** `apps/web/scripts/bottom-sheet-contract.test.mjs` now asserts the exact sheet wrapper and force-sheet marker and rejects the previous inline-form structure.
- **Change count:** one product-surface correction. No other UI, form, page, or stylesheet was changed.

## Verification plan / proof boundaries

- The existing contract suite and full `npm run check` are required on the exact PR head.
- The existing build workflow runs the 390px Bottom Sheet visual check and the student/teacher/admin role Bottom Sheet matrix at 390px and 1440px using local preview fixtures. These are build/fixture evidence, not authenticated production role proof.
- The required `live-production-qa` run must separately pin production to the expected base SHA and capture public Home/Login at 390px and 1440px. No production credentials or writes are needed for that public read-only proof.
- The new PR body guard must run against this PR and accept the truthful executable marker in its body.
- No assertion, permission, workflow, allowlist, or required check was weakened; no new CI workflow was introduced; no bundle budget was changed (210000 bytes remains the cap).
- No `LIVE_DEMO_*`, production auth/session creation, production writes/deletes, Supabase mutations, pricing edits, landing-page changes, or #200 activity.
- Evidence map remains 20 proven / 7 partial / 2 blocked; Nusuk remains `not_signed_off`. This audit does not promote either status.


## Superseding source correction — baseline 553cf200 (2026-12-28)

The earlier inventory above is superseded where it describes the group/class/plan editors as compliant sheets. Re-inspection at `553cf200b51f833825eb69d3eee6a94fee8b9189` found three dense-form overrides that bypass the shared control-count policy:

| File / surface | Prior behavior | Corrected policy |
|---|---|---|
| `apps/web/src/App.tsx` — Create group | `data-os223-presentation="sheet"` plus `data-os223-force-sheet="true"` | Remove both overrides; shared policy classifies the dense form as a page |
| `apps/web/src/App.tsx` — Create class | `data-os223-presentation="sheet"` plus `data-os223-force-sheet="true"` | Remove both overrides; shared policy classifies the dense form as a page |
| `apps/web/src/PlansAdmin.tsx` — plan editor | Forced sheet despite its multi-field editor | Remove force-sheet; retain the editor disclosure as `plan-editor-page` and let the shared policy choose page |

Short form sheets remain unchanged: closed by default, opened from below the persistent bottom bar, internally scrollable, with the navigation visible and hit-testable. The crowded full-page presentation may hide the mobile bar while active. The admin plan editor continues to use the authenticated admin save path and canonical plan records; no static prices are introduced.

CI coverage is extended to 375×812 in the axe and role matrices and to the focused Bottom Sheet visual run, in addition to existing 390×844 and desktop coverage. This source correction does not itself assert CI success; exact-head CI is the acceptance gate. No production login, writes, deletes, or `LIVE_DEMO_*` activation is permitted.

Evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. Nusuk parity remains `not_signed_off`.
