# Plan — post-#420 natural WIRD-14/28 post-deploy resolver

Date: 2026-12-27
Base: main `5f87d3fd7de6fca896f2e4d05d6e9f91bb5b3f77`
Branch: `fix/wird-post420-natural-postdeploy-resolution-2026-12-27`

## Inspection and root cause
- PR #419 merged as `940e7db43e886ced9fa393bbdb249ae7961342e5`; PR #420 fixed the exact #419 branch selector and merged as `5f87d3fd7de6fca896f2e4d05d6e9f91bb5b3f77`.
- Cloudflare production deployment for #420 succeeded at the exact merge SHA. Post-deploy `live-production-qa` succeeded on that SHA; home/login, authenticated student/teacher/admin routes, Bottom Sheets, plans and official listing-asset comparisons passed at 390/1440.
- Inspection of the completed post-deploy workflow logs shows the resolver selected PR #420 (the latest merge), set `wird14_28_natural=false`, and skipped the natural audit. The resolver only enabled the natural audit when the deployed merge itself was the original #419 branch; it did not recognize the follow-up selector-repair PR #420 as requiring the same post-deploy audit.
- This is a genuine post-deploy routing defect, not a product runtime defect. No natural backend error was observed. #14/#28 remain PARTIAL.

## Scope and implementation
1. Keep the existing live natural-state audit unchanged; no duplicate evidence layer or new screenshot set.
2. Add the exact #420 branch to the post-deploy merged-PR natural-audit selector and its fail-closed requirement.
3. Extend workflow contract tests to assert that a merge of the selector-repair branch triggers the same natural audit while staying UI/UX-only and production-write-disabled.
4. Keep #419's selector intact; do not broaden the selector to unrelated branches.
5. No runtime, database, auth, schema/RLS, permissions, secrets, session, pricing, mascot, landing, Bottom Sheet, or #200 changes.

## Acceptance
- Focused workflow contract tests, validate, GitGuardian, both builds, and read-only `live-production-qa` all SUCCESS on one exact PR head.
- After merge, verify Cloudflare deployment and exact `version.json` SHA; require the post-deploy natural WIRD-14/WIRD-28 audit to execute on the exact merge SHA.
- Keep 20 PROVEN / 7 PARTIAL / 2 BLOCKED and Nusuk `not_signed_off`; loading/empty alone does not promote #14/#28. No production writes/deletes.
