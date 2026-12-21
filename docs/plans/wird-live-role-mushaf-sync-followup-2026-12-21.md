# Follow-up plan — repair the post-#316 SPA drawer gate

Date: 2026-12-21 EET
Repository: AbdullahOmaar/quran-academy
Single active branch: feat/wird-live-role-mushaf-sync-2026-12-21
Base: main after PR #316 merge 5590643741bd45c2f19cd2fecf0a2b5f9d3bef1a

## Evidence and diagnosis

The post-deploy run 50766300586 reached the student desktop route screenshots, then failed at logout in apps/web/scripts/live-spa-navigation.mjs:20. The helper required DOMMatrixReadOnly(transform).m41 to be within 1px of zero. The role matrix separately establishes readiness by checking the drawer's visible viewport bounds. The failure is therefore localized to an inconsistent readiness predicate; current logs do not prove the production drawer itself is unusable.

## Planned implementation

1. Keep the existing 15-second timeout and exact route assertion.
2. Replace the transform-translation-only gate with observable usability:
   - drawer exists and has .open;
   - computed visibility is visible and pointer-events are enabled;
   - bounding rectangle is non-empty and fully within the viewport;
   - any Web Animations API animations affecting the drawer have finished (not running or pending).
3. If readiness times out, capture sanitized diagnostics: class, aria-hidden, computed visibility/pointer-events/transform, bounding rectangle, viewport, and animation playState. Never log credentials, tokens, session IDs, or user data.
4. Preserve a real pointer click and exact same-document pathname assertion.
5. Add deterministic regression tests for fully-open drawer with non-zero transform matrix (valid if geometry is on-screen), hidden/off-screen drawer (reject), running animation (wait), and route assertion.
6. Run npm run check and npm run build in GitHub Actions on the exact branch head. Then run the existing post-deploy role matrix; do not skip or mask downstream authenticated Mushaf/lesson checks.
7. Merge FIFO only when all mandatory checks are green on one exact head. Verify automatic deployment and inspect the live site. Distinguish browser-runner availability from site availability; if a free authenticated browser runner is unavailable, record the exact unavailable proof and do not claim it passed.

## Safety

No timeout inflation, weakened assertions, continue-on-error, skipped-as-green, secrets exposure, database/schema/RLS changes, paid services, or browser-credit top-ups. Keep one branch and preserve all other workflow gates.
