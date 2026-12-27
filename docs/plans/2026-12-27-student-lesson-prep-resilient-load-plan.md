# Student lesson preparation — independent source loading and retry

**Base/main:** f192f371fe285cfd96e5ee8ddd05ebb92e7559ae
**Branch:** feat/student-lesson-prep-resilient-load-2026-12-27
**Scope:** one student-facing product reliability batch, one PR; no parallel branch.
**Production writes:** prohibited. All reads remain authenticated and student-scoped.

## 1. Inspection findings

- The current planned-session readiness card is rendered only for the authenticated student on their own planned session.
- Its homework query and the two assessment/focus queries are independent reads, but the component currently wraps all three in `Promise.all`. A failure in any one request clears both the homework and recurring-focus sections and marks the entire card unavailable.
- The card already has separate user-facing sections, existing “قريبًا” copy, student identity guards, and an exact assignment deep link. Reuse those; do not add another page or form.
- The same issue applies to retry: the student currently has no in-place retry action when these reads fail.
- No backend, schema, RLS, API, production-data, session, or demo-session change is required.

## 2. Product change

1. Load homework independently from assessment history.
2. Treat assessment + error reads as one logical focus source; a failure there must not hide successfully loaded homework.
3. Use independent loading/ready/unavailable states for the two visible sections.
4. Preserve successful data and its ready state when the other section fails.
5. Add a concise, accessible retry action to each unavailable section. Retry re-runs the read-only loading cycle and never submits or mutates data.
6. Keep the existing empty states distinct from unavailable states, and retain Arabic/English copy.
7. Ignore late results after unmount or student identity change.

## 3. Files

- `apps/web/src/StudentLessonPrepCard.tsx`: independent settled reads, per-section state, safe retry.
- `apps/web/scripts/student-lesson-readiness-contract.test.mjs`: assertions for independent failure isolation, section-specific states, retry affordances, student-scoped reads, and no mutation path.
- This plan records the final diff and exact-head verification.

## 4. Acceptance

- Homework failure does not suppress successful focus data; focus failure does not suppress successful homework.
- Assessment/error source failures keep only the focus section unavailable; the homework section remains independent.
- Each unavailable section has an accessible retry action; retry does not submit, review, create, update, or delete records.
- Student ID filtering, auth checks, private-note exclusion, assignment deep link, and existing designed empty states remain intact.
- Run the focused lesson-readiness contract and full `npm run check`, `npm run build`, Validate, GitGuardian, both build workflows, and read-only live production QA on the exact final PR head. No skipped check counts as passed.
- Live UI remains student-only on the planned-session detail. Check 390px and 1440px, Arabic/English, light/dark, no overflow or raw backend error.
- Merge only after every required exact-head check is SUCCESS. Then verify automatic Cloudflare Pages deployment, `version.json` and bundle identity, home/login, and student lesson detail at 390px and 1440px. Delete the merged branch only after merge/deploy/live proof.

## 5. Non-goals

- No production writes, test submissions, attendance, assessment, homework assignment/review, upload, cleanup, or account/session mutation.
- No Supabase schema, migration, RPC, RLS, secrets, or connector changes.
- No pricing, packages, public landing, mascot, QR, corpus, or PR #200 changes.
