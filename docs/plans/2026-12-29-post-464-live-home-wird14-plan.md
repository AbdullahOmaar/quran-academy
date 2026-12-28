# Plan — post-#464 live public-home determinism + earliest eligible WIRD partial audit
Date: 2026-12-29
Base/main SHA: `76e903124087d0e59ddb7ba922441fbaf574a640`
Prior PR: #464 merged; deployed SHA must be read from production `version.json`.
Branch: `audit/wird-post-464-live-home-wird14-2026-12-29`
Scope: one read-only production Home audit and one evidence disposition for WIRD-14. No application UI changes, no production writes, no role authentication, no owner secrets.

## Inspection before implementation

- #464 merge is confirmed at `76e903124087d0e59ddb7ba922441fbaf574a640`; its exact reviewed head was `12e826b73dcb8aedad55d9880237da2570229e46`.
- #464 already added a Playwright script `apps/web/scripts/live-public-plans-390-1440.mjs` that can verify repeated successful catalogue loads at 375/390/1440, contaminated localStorage, failed RPC, empty RPC, designed unavailable copy, no stale prices, no runtime errors and zero mutations. The script also requires live `version.json` to equal `CF_PAGES_COMMIT_SHA`.
- The existing PR live-QA workflow runs that proof against the candidate preview, not necessarily the already deployed production baseline. The post-#464 production run must explicitly run the same proof with `LIVE_VISUAL_BASE_URL=https://wirdacademy.pages.dev` and `CF_PAGES_COMMIT_SHA=github.event.pull_request.base.sha`.
- The web fetch surface could not read `/version.json` directly, and the authorized Desktop Commander device is Offline. Therefore no direct-live result is claimed before the GitHub Actions browser run.
- Current 29-item ledger is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. The first three partials (#06/#07/#11) require owner-supplied raw Nusuk references/tokens or a safe non-production media target. The next partial, #14 (learning states), is the earliest candidate without a new owner asset, but its exact closure gap is a natural backend error state not observed. Do not inject/forge a learning backend failure to claim natural evidence.

## Implementation / verification plan

1. Add this plan before implementation.
2. Add a dedicated production-live public-plan freshness step to `.github/workflows/live-production-role-mushaf.yml`, gated on successful deployed-SHA readiness. It reuses the existing script without changing product code or production data.
3. Run it with stale local USD 80/150/240 and SAR 25/45/80 snapshots seeded only in the ephemeral browser; repeat the real public RPC catalogue three times at each 375/390/1440 width; then intercept browser-local RPC calls to exercise failure at all three widths and empty catalogue at 390. The intercepted cases are test transport only; they do not change Supabase.
4. Require the new production-live evidence outcome for this workflow-only PR. Preserve all current checks and guards; no skipped result counts as PASS.
5. Audit WIRD-14 disposition against the current canonical ledger. If the authenticated natural-state path cannot run without forbidden/unapproved LIVE_DEMO credentials, record the precise evidence gap and leave #14 PARTIAL. No synthetic backend fault and no evidence-map promotion.
6. Update the evidence appendix with exact deployed SHA, bundle, run/artifact IDs, screenshots/summary, request counts, runtime errors, writes/deletes, and limitations only after the workflow produces them.
7. Keep one Draft PR open for independent Boss judgment; no Ready transition, no self-merge.

## Acceptance

- Production `version.json.sha` exactly equals the base SHA captured by the workflow; production Home uses the deployed bundle.
- Successful catalogue fingerprints match across repeated reloads and 375/390/1440; approved Arabic H1 remains `رحلتك مع القرآن تبدأ بوِرد`.
- Browser-local contaminated storage does not alter live prices. RPC failure and empty catalogue show `الباقات قيد التحديث`, zero price cards, retry action, no raw backend message and no stale USD/SAR amount.
- Production write/delete/mutation counts are zero; no authenticated role access or Supabase account mutation.
- WIRD-14 remains PARTIAL unless natural live error evidence is independently observed. The map stays 20/7/2 unless a specific acceptance condition is met.
- No public landing redesign, no public mascot, no price edits, no schema/RLS/secrets changes, no Bottom Sheet changes, no #200 activity, no Nusuk sign-off.

## Responsive UI scope

No product UI/CSS changes are planned. The read-only public Home proof captures 375, 390 and 1440 widths; the requested 375px result is retained as evidence. If any UI change becomes necessary, stop and revise the plan before implementation.
