# Plan — hide unapproved demo sessions and repair live class proof

Base: main @ 43ff3c79b8a1c0dcd36c716ae359b2794a45d209
Branch: fix/hide-unapproved-demo-sessions-2026-12-22

## Goal
Keep explicitly marked, unapproved DEMO sessions out of student and teacher session lists, and make the live-class E2E identify the newly scheduled class by stable session identity and normalized visible title.

## Files
- apps/web/src/App.tsx — broaden the existing unapproved demo-session predicate and filter student/teacher session collections only.
- apps/web/scripts/admin-demo-records-display.test.mjs — add regression assertions for the expanded Arabic/English demo markers and both role filters.
- apps/web/scripts/live-real-class-390.mjs — verify the exact scheduled session by stable ID/link and compare a UUID-sanitized title, without requiring the hidden UUID in visible text.

## Safety boundaries
- No database writes, migrations, RLS changes, or changes to existing session data.
- Do not hide legitimate classes that do not carry an explicit DEMO marker.
- No pricing, plans, landing page, or new feature changes.
- Preserve the existing Bottom Sheet and persistent navigation behavior.

## Checks
- Focused Node tests for demo-record filtering and live-class matching.
- Existing project check/build and CI on the final PR head.
- Re-run post-merge live-production QA; report each result separately, including any owner-gated Mushaf synchronization proof.

## Acceptance
- The two unapproved DEMO title variants in the failing production log are excluded from student and teacher views.
- The newly scheduled real class is found by exact ID and its displayed title is checked after UUID sanitization.
- Existing legitimate classes remain visible.
- PR is merged only after required checks are green; then verify Cloudflare production SHA/bundle and live 390 role views.
