# WIRD-28 responsive live mascot evidence — 2026-12-24

This directory indexes the CI evidence from PR #372, run [51628191809](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809), exact tested head `1603b4c2635c03ae53bfc7eec2a6760392ba5088`.

## Planned coverage
- Roles: student, teacher, admin.
- Themes: light, dark.
- States: loading, empty, error.
- Viewports: 390×844 and 1440×900.
- Expected screenshots: 36, each with an adjacent JSON record, SHA256 manifest, summary and provenance.

## Evidence classification
The browser authenticates using existing owner-managed role accounts and pins the live production SHA and bundle. The loading state holds an allowlisted read-only request; empty/error states use client-side interception of allowlisted GET/RPC reads. All non-allowlisted mutations are blocked and recorded. This is **live production code with client-side read-only fault injection**, not a claim that natural backend loading/error data occurred.

No production writes/deletes are permitted. No account linking, session creation, or data seeding is performed.

## Acceptance boundary
Even if all 36 captures pass, WIRD-28 remains PARTIAL until the evidence is independently accepted under the project's evidence rules; the matrix alone does not imply natural backend state coverage or owner approval. WIRD-14's local preview fixture remains local-only. WIRD-17 remains dependent on a real assigned session. Nusuk remains `not_signed_off`.

## Captured evidence

- WIRD-28 artifact [17784403578](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809/artifacts/17784403578): 36 PNGs, 36 per-capture JSON files, summary, provenance and SHA256SUMS. Artifact summary: `status=passed`, `visualCaptures=36`, `productionWrites=0`, `productionDeletes=0`.
- Live role / pricing / sheets artifact [17786930028](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809/artifacts/17786930028): role screenshots, public plan proof and Bottom Sheet matrix.
- Official Nusuk comparison artifact [17786152343](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809/artifacts/17786152343).
- Nusuk diagnostics artifact [17786850047](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809/artifacts/17786850047).

The pre-deploy live QA outcome was `passed_predeploy_with_external_dependencies` in `owner_ui_ux_only` scope. Bottom Sheets and public plans passed; pricing edits, class/session lifecycle and Mushaf sync were not performed. The CI artifact is the source of the binary PNG/JSON files; this README does not fabricate or inline screenshots.
