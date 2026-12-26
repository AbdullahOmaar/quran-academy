# Post-#389 deployment readback and next QA repair — 2026-12-26

## Verdict

**Cloudflare production deployment: PASS. Post-merge GitHub build: FAIL. Runtime UI evidence: same deployed JS/CSS bundle as the immediately preceding #388 deployment, whose read-only live QA passed. The complete post-#389 CI cycle is not PASS because the persistent-shell job failed and later steps were SKIPPED.**

## Exact source, deployment, and bundle

- Merged PR: [#389](https://github.com/AbdullahOmaar/quran-academy/pull/389).
- Main source SHA: `08e8c28bab0357ef5e3b742fa6accf4792cc8131`.
- GitHub deploy request run [51896513863](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51896513863): SUCCESS.
- Cloudflare Pages production deployment: `d2ed9287-4581-4195-8bf7-8edd5e5f2523`; source SHA matches main; Cloudflare build and deploy stages both SUCCESS.
- Deployed JS: `/assets/index-VFuyj0SV.js`, Cloudflare file hash `3b6e87b2382938bcba48e3b573f54d54`.
- Deployed CSS: `/assets/index-1Cl4UJkL.css`, Cloudflare file hash `b46be27fed6d59b067c12ba4e3d60523`.
- The immediately preceding #388 production deployment `82fd970a-91ea-4208-9f29-9850f12d3a17` has the identical JS and CSS file hashes. PR #389 changed evidence/docs/CI routing only, not application runtime code.

## Runtime UI evidence carried forward by exact bundle identity

- Prior post-deploy read-only live QA [run 51893444616](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51893444616) completed SUCCESS against the identical deployed application JS/CSS bundle.
- That run verified 390px and 1440px public/role surfaces, authenticated student/teacher/admin role matrices, and the relevant read-only role flows.
- The prior #388 build run `51893407976` completed the shared Bottom Sheet and all-role form-sheet checks (steps 29–30): sheets remain above the persistent bottom navigation and use internal scrolling at 390px/1440px.
- This is a valid same-runtime-bundle carry-forward, not a claim that a fresh independent Playwright browser session was run after the docs-only #389 merge.

## Post-#389 build failure — exact disposition

- GitHub build run [51896513830](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51896513830): FAILURE.
- `npm run build`, `npm run check`, the WIRD-14/WIRD-28 captures, responsive profile checks, accessibility checks, and both Bottom Sheet verification steps completed SUCCESS before the failing persistent-shell step.
- Exact failed step: `Verify persistent role shell and directional mobile navigation at 390px`.
- Exact failure: `teacher [verify drawer close interactions]: page.waitForFunction: Timeout 8000ms exceeded.`
- Artifact: `responsive-profile-visual-proof`, ID `17892136057`, SHA-256 `fa885f56a5760caa20d708a0bc2d890653fc12e946f33687ff7e8ac25e69bf60`. The screenshot `persistent-shell/teacher-failure-390.png` shows the drawer still open. The old script grouped close-button, scrim, and Escape into one stage, so it did not identify which transition timed out.
- Later steps (live Mushaf, live home, live admin sheet, full role journey, recitation/audio/social, full locale/theme role matrix, desktop drawer, and malformed teacher calendar) were SKIPPED after the job failure. None are counted as PASS by this run.
- The next branch isolates each close transition, uses a real pointer click outside the drawer for scrim coverage, and records class + ARIA state on failure. Product runtime behavior is not changed unless a real UI defect is reproduced.

## Class-title proof

- Existing `live-real-class-title.mjs` and `live-real-class-title.test.mjs` already strip only a trailing internal UUID suffix, normalize Arabic/Persian digits and whitespace, and assert the teacher and student lesson heroes against the sanitized customer-visible title.
- Keep these assertions. No class creation, attendance, evaluation, homework, or production write is performed by this QA repair.

## 29-item map and owner gates

**20 PROVEN / 7 PARTIAL / 2 BLOCKED — unchanged.**

- #14: **PARTIAL**. The live learning routes are covered, but natural backend loading/empty/error states are not all proven.
- #28: **PARTIAL**. Client-side read-only fault injection does not prove natural backend states.
- #06: **BLOCKED-OWNER** for a raw, matching 390px in-app Nusuk screenshot for the same role/screen/state. Promotional App Store/Google Play assets are not equivalent.
- #11: **BLOCKED-OWNER** for a designated non-production writable environment to verify profile-image upload, save, and reload. Do not substitute production writes.
- Nusuk parity: `not_signed_off`; no owner visual sign-off is implied.
- Bottom Sheet rule remains binding: short forms open from the bottom, the bottom bar remains visible and operable, content scrolls internally; crowded workflows remain dedicated pages.

## Safety and scope

- No production writes/deletes, account/session creation, cleanup, pricing changes, secrets, migrations, schema/RLS changes, or manual deployment.
- #200 remains the sole deferred open PR and is untouched.
- The new branch is read-only/UI-UX QA only and is explicitly excluded from production-write opt-in.
