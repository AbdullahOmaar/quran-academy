# WIRD-28 responsive live mascot evidence — 2026-12-24

This directory is the archival target for the CI artifact produced by PR #372.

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

The CI artifact is the source of the binary PNG/JSON files; this README does not fabricate or inline screenshots.
