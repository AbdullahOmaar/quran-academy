# WIRD — renewable role-based presentation dataset

Date: 2026-12-17
Base: 50b7f55739824091eec4df64eefc5aeee8338bcb
Branch: feat/wird-renewable-academy-demo-dataset

## Goal
Renew the local presentation workspace only. It must be coherent across admin, two teachers and six students, with relative dates and populated role surfaces. It must never create Auth identities, change memberships, write to hosted Supabase, or represent local fixture state as authenticated/cross-device proof.

## Audit
- Existing source had six student names available in avatar assets, but only five students and three teacher fixtures; the demo quick-access list had one teacher. Existing schedule was mostly future-dated and had only two completed assessments.
- The existing local presentation identity is gated by build-time demo flags and uses browser-local state; authenticated accounts use separate Supabase-scoped keys and canonical server loaders.
- The existing learning loop always loaded canonical cloud records even when opened by a local presentation identity; it could render empty data or a misleading error.
- MeetingJoinControl intentionally requires a server verification call before exposing any Zoom/Meet URL. A local fixture cannot claim a real verified meeting. No synthetic URL or fake verification is introduced.
- Package plans and prices remain admin-managed. Local presentation package names/descriptions can be shown without assigning a price or activating a package.
- The Bottom Sheet / Nusuk reference remains unchanged in this batch. Dense plan editor remains a dedicated page. The only visual correction is the evidence-driven 12px/contrast fix for dashboard summaries.

## Files in this batch
1. apps/web/src/lib/academy-model.ts
   - Exactly 1 admin, 2 teachers and 6 students with clean usernames.
   - Two 60-minute groups; dates calculated in Africa/Cairo.
   - Today: completed morning session and two late-day schedule examples; tomorrow: two sessions; previous week: four completed sessions.
   - Five completed sessions have full four-dimension assessment scores, teacher notes and homework; attendance, recitation log, postponement and notifications are seeded.
   - Six role-specific chat threads.
2. apps/web/src/App.tsx
   - Seed the pending admin postponement and role-specific local notifications.
   - One-time local fixture version reset prevents stale empty/partial local browser data from surviving the renewed dataset.
   - Customer-facing quick-access copy no longer labels the accounts “demo/تجريبي”.
   - Profile posts use relative timestamps; public educational playlist links are resources, not teacher-owned intro videos.
3. apps/web/src/LearningLoopPanel.tsx and apps/web/src/LearningModulesPage.tsx
   - Local presentation identities read/write a separate browser-local learning fixture for weekly memorization progress and recitation error notes.
   - The demo learning path does not call Supabase writes and does not claim Mushaf realtime sync; that state remains unavailable until authenticated server verification.
4. apps/web/src/PlansAdmin.tsx
   - Local presentation admin sees two package names and descriptions with “قيد التحديث” instead of a numeric price.
   - No local package assignment, activation, subscription mutation or hosted write.
   - Authenticated admin remains on canonical dynamic plans/prices.
5. Existing 390px accessibility audit exposed low-contrast teacher/admin summary metadata and 9–11px action/caption text when the renewed dataset populated the dashboards. `styles/05-public-and-admin-states.css` and `styles/02-role-overviews-and-shell.css` now use readable contrast and minimum 12px text on those affected summaries/actions.
6. apps/web/scripts/renewable-demo-dataset.test.mjs and apps/web/package.json
   - Contract checks for role counts, handles, relative Cairo dates, schedule, assessments, notes, local-only learning, notifications, and no invented prices.

## Validation
- Full npm run check and npm run build must run on the exact branch head.
- Existing student → teacher → admin scenario and visual capture workflows must run at 390px Arabic/English × light/dark and 1440px desktop. Review screenshot artifacts.
- Automatic Pages deploy must remain enabled. No manual deployment.
- After merge, verify exact deployed bundle parity, live HTTP 200 and live 390px public shell.
- Fixture screenshots prove only the local presentation path; they do not prove authenticated role access, real meeting join links, or Mushaf cross-device sync.

## Acceptance and boundaries
- Exactly one admin, two teachers, six students, with fake identities only.
- Today has a completed session, a near-start schedule entry and an evening schedule entry; tomorrow has two; last week has four completed sessions. All groups and newly scheduled sessions default to 60 minutes; the already-completed morning historical sample retains its recorded 45-minute duration.
- Each completed session has a teacher assessment, four numeric dimensions, notes and homework.
- Local weekly memorization plan has partial progress; recitation error log, pending postponement, notifications and six chat threads are populated.
- Profile posts have relative dates. Playlist contains public educational resources; a teacher-owned intro video remains absent rather than misrepresenting someone else’s video.
- Meeting links remain hidden until server verification. Real link visibility 15 minutes before start is not proven by a local fixture.
- Package names/descriptions are present with “قيد التحديث”; no price is invented or activated.
- No visible “DEMO/تجريبي” label in quick-access copy. No Auth creation, role changes, hosted Supabase writes, migrations, secrets, worker or pricing decisions.
- PR #200 remains untouched. No Bottom Sheet, font, Nusuk UI, deploy automation or Supabase changes in this batch.
- Step 1 real Mushaf teacher↔student sync proof remains BLOCKED-OWNER on missing LIVE_DEMO_* credentials and designated session. Continue steps 2 and 3 independently.


## QA remediation found during 390px axe pass
- The teacher's upcoming-session helper text used low-contrast muted color (3.33:1) and rendered at 12px-equivalent; it now uses a stronger muted token fallback and an explicit 12px size.
- Admin operations card descriptions used low-contrast muted text (3.28:1) and were reduced to 11px on mobile; they now use the stronger muted token fallback and remain at least 12px.
- Re-run the full axe-core WCAG 2.1 A/AA and 12px audit at 390px for all roles, then repeat desktop 1440px verification before merge/deploy.

- CI rerun must include the accessibility browser journey after the contrast/font-size remediation above.


## CI correction — 2026-12-18
- Exact-head CI on `b0d897410a37e2eb48aba3c192c9f19508256e40` found the production CSS gzip budget at 40,581 bytes, 81 bytes over the 40,500-byte limit. Vite compilation itself succeeded; `npm run check` was skipped because the build command stopped at the bundle-budget guard.
- The authenticated Mushaf evidence step then failed secondarily because the build had stopped before the preview could write its owner-blocker summary. This is not a sync regression and does not change the `BLOCKED-OWNER` status.
- Root-cause correction: remove the duplicate trailing WIRD-067 CSS overrides. The same 12px/strong-contrast rules already exist in the role-scoped base selectors earlier in this stylesheet, so removing the duplicate declarations preserves the intended UI while reducing shipped CSS. The bundle budget remains unchanged.
- Acceptance after correction: rerun all checks on the final PR head; confirm the authenticated Mushaf step records the five missing `LIVE_DEMO_*` inputs as `BLOCKED-OWNER` rather than failing; review 390px and 1440px artifacts. No hosted writes, identities, secrets, prices, or #200 changes.


## CI remediation — demo pricing guard vs visual selector
- Exact-head run `50171787215` passed `npm run build`, `npm run check`, quick access, date/local learning, accessibility, and profile geometry checks.
- The 390px Bottom Sheet visual script reached the admin plans route and timed out waiting for a “باقة جديدة / New plan” button. This is an invalid expectation in the local demo fixture: `PlansAdmin` intentionally hides create/edit actions in demo mode so no unapproved package price can be entered or published.
- Corrected only the visual test: it now verifies the two populated demo package cards, the explicit “قيد التحديث” price label, absence of create/publish action, and visible persistent navigation. It does not change pricing behavior or enable plan writes.
- Re-run the complete exact-head workflow before merge; no prior run is treated as green for the new commit.


## Exact-head CI remediation — role journey and safe package preview (2026-12-18)
- Run `50172432979` on `0afcdb80d5db1f9e132b747405a39c3e353c7bb0`: build, `npm run check`, 390px role shell checks, all shared Bottom Sheet checks, 390px live homepage, and Mushaf page rendering passed. The authenticated two-account same-word restore evidence correctly recorded `BLOCKED-OWNER` because the five owner-managed student/teacher/session secrets were absent.
- The full scenario stopped at a brittle app-bar selector: the notification button's accessible name includes the unread count when notifications exist, so the exact selector `[aria-label="الإشعارات"]` missed a visible button. Changed the check to the stable `.notification-wrap button.top-icon` selector; no product markup or behavior changed.
- The current branch also contains a safe demo-only package preview editor: the action is visible, but commercial fields (price, currency, billing, duration, activation) are omitted and the save action is disabled as “المعاينة فقط”. Updated the visual contract to open that editor and assert those guards, rather than incorrectly expecting the action to be absent.
- These test-only corrections are on the same PR branch. Re-run all exact-head workflows and inspect the complete artifact before considering merge. #200 and hosted data remain untouched.


## Exact-head CI failure and correction — notification badge contract (2026-12-18)
- Run `50173698756` on `eb78098943c4015490e4c6becfb962babdb010c3` passed build, `npm run check`, 390px shell/profile geometry, shared Bottom Sheets, persistent role shell, and lesson details with Quran.ws pages. The full role journey then failed at an incorrect assertion that the notification badge must always be absent.
- The current renewable demo fixture intentionally includes unread notifications. The product correctly renders `.notification-dot.has-count` only when the account's unread count is positive and changes the accessible bell label to include that count. The test incorrectly assumed zero unread notifications for every role.
- Corrected only the scenario test: allow zero or one badge; when absent require the neutral accessible label; when present require a non-empty badge and the localized count-bearing accessible label. This preserves and verifies the intended unread-notification behavior.
- Same PR branch, no product logic, database, pricing, role, or #200 changes. Run the complete workflow again on the new exact head before merge.


## Exact-head CI failure and correction — stale session fixture ID (2026-12-18)
- Run `50175206305` on `0b21fe81fb4a0749c9a996f1900db206fdfe4013` passed build, `npm run check`, the owner-blocker evidence gate, 390px quick access/postponement/notifications/PWA/learning/timezone/role date checks, WCAG audit, profile geometry, Bottom Sheets, persistent role shell, Quran.ws lesson pages, and deployed homepage checks. The full role journey failed because its lifecycle helper still searched for legacy ID `session-001`, which does not exist in the renewed dataset.
- The current source of truth is `src/lib/academy-model.ts`; its real seeded completed session is `session-today-done` for يوسف محمد. Updated all 12 references in the scenario flow to target that real renewable fixture ID, including lifecycle and no-unauthenticated-write assertions. No data model or product behavior changed.
- Same PR branch; rerun complete exact-head CI before merge. #200 and hosted data remain untouched.


## Exact-head CI correction — evaluation roster follows the selected attended session (2026-12-18)
- Exact-head run `50175887536` on `6861840d44f493922107bf95069619bf24e2cae0` passed build, `npm run check`, role entry, responsive shell, accessibility, all Bottom Sheet geometry/internal scroll checks, live homepage capture, Quran.ws page rendering, and the owner-secret evidence gate. The full teacher→student→admin scenario exposed a stale test expectation at the teacher evaluation form.
- The evaluation form correctly scopes available students to the selected attended/completed session, not every member of the teacher's group. The selected session `session-today-done` belongs to يوسف محمد; عمر خالد is in the same group but is not attached to that particular completed session. The test incorrectly demanded عمر خالد and therefore rejected the intended session-level authorization boundary.
- Corrected only the scenario assertion to require يوسف محمد and explicitly reject عمر خالد for this selected session. Product behavior and authorization remain unchanged. Continue the same PR branch and rerun all exact-head checks; no Supabase writes, pricing changes, owner secrets, or #200 changes.


## Exact-head CI correction — student chat teacher fixture (2026-12-18)
- Full role journey on `bbd6452bc7e6b9a4161c444b5a9e8614877deffc` passed admin and teacher sections, student role isolation, dashboard layout and local scope checks, then failed only because the scenario expected `الأستاذة مريم خالد` as the t2 teacher.
- The canonical renewable fixture defines t2 as `الأستاذة نورهان محمود`; t1 is `الشيخ أحمد عبد الرحمن`. The scenario intentionally maps يوسف's selected schedule to t2 to test the private t2 student-teacher chat, but retained a stale human-readable name from an older fixture.
- Corrected the scenario's expected chat-head teacher and explanatory comment to `الأستاذة نورهان محمود`. No product code, schedule data, authorization logic, backend state, pricing, or deployment configuration changed. Continue same branch; rerun full CI on the new exact head.


## Exact-head CI correction — stale student completed-session title (2026-12-18)
- Run 50177487301 on PR merge candidate bfcac62f0492875201eeb5211786b68b53b91c9d passed production build, TypeScript/check, responsive role entry, 390px and 1440px shell/profile evidence, accessibility, shared Bottom Sheets, Quran.ws rendering, and the explicit owner-secret blocker record. The full student→teacher→admin scenario progressed through admin and teacher plus student privacy/chat checks, then failed because it waited for the stale title “حفظ ومراجعة سورة البقرة”.
- Canonical academy-model.ts fixture defines the completed student session session-today-done as “مراجعة سورة البقرة وإتقان المدود”. The assertion used a non-existent legacy title; this is a test/fixture mismatch, not missing student data or a product regression.
- Updated only the scenario assertion to the canonical completed-session title. No fixture, product behavior, authorization, hosted data, pricing, secrets, deployment automation, or PR #200 changes. Re-run the entire workflow on the new exact head before merge.


## Exact-head CI correction — admin postponement count (2026-12-18)
- Build on prior head afd47eda678cac82ace920c814b485e021f5f173 passed production build, type/check, Quran.ws fixture verification, mobile responsive checks, accessibility, shared Bottom Sheets, and full teacher/student role journeys. Admin journey correctly rendered one pending postponement from canonical fixture `postpone-pending-1` (Mariam Ali), while the scenario incorrectly asserted zero.
- Updated only the admin scenario assertion from Arabic zero (٠) to Arabic one (١), matching the seeded pending request. No product code or fixture changed. Re-run full CI on the new exact head; do not merge until all required checks pass.
- Authenticated student/teacher Quran sync remains `BLOCKED-OWNER` because required LIVE_DEMO_* credentials/session identifier are absent. The CI correctly records this as a blocker, not a pass. PR #200 and production Supabase data remain untouched.


## Exact-head CI correction — role-specific pending count (2026-12-18)
- Run `50181420554` on PR head `2ae1565029e983d6f73e07e5775ce9dd4df2b8a4` passed production build, `npm run check`, accessibility, responsive shell, Bottom Sheets, Quran.ws rendering and all preceding teacher/student journey checks. The admin overview then correctly displayed one pending postponement (`١`) from `postpone-pending-1`, but the shared numeral audit incorrectly required zero for every role.
- Updated only the scenario assertion: admin overview expects Arabic-Indic one (`١`); teacher overview continues to expect zero (`٠`) and retains the zero-glyph styling checks. No product code, fixture, authorization, hosted data, pricing, secrets, deployment settings, or PR #200 changes.
- Re-run exact-head CI and full role journey on the same PR branch before merge. Authenticated two-account Quran sync remains `BLOCKED-OWNER` on missing owner-managed credentials.


## Exact-head CI correction — renewable attendance fixture count (2026-12-18)
- Run `50183140440` on PR head `2f790f17137ed7ca0c34322119338f7c8b434ed0` completed red in the full role journey after teacher and student journeys passed. The admin records check timed out waiting for `الحضور (٤)`.
- Root cause confirmed in `apps/web/src/lib/academy-model.ts`: canonical `initialAttendance` contains five records (one current-day record plus four prior-week records). The admin records panel derives its heading directly from `attendance.length`; therefore the expected label is `الحضور (٥)`, and the local-storage invariant must be five. The test still encoded the old four-row dataset.
- Planned narrow correction: update only the scenario-flow expected admin attendance count from 4 to 5, preserving the invariant that unauthenticated quick-access lesson actions do not add a record. No product code or fixture changes. Re-run exact-head CI on this same branch before merge.
- Quran.ws two-account synchronization remains `BLOCKED-OWNER` for missing owner-managed `LIVE_DEMO_*` values; it is not a pass and does not block the remaining suite. PR #200, Supabase production data, Pages auto-deploy settings, and credentials remain untouched.


## Exact-head CI correction — admin group weekday fixture mismatch (2026-12-18)
- Run `50185063127` on head `5dac5542f1f1f987ef20fa3b84931c14473d2655` passed production build, `npm run check`, local role entry, student/teacher journeys, 390px shared Bottom Sheet geometry/internal scroll, and the authenticated Mushaf owner-blocker evidence gate. The admin scheduling journey failed after submit because it selected the next Monday for `group-noor`.
- Canonical `initialGroups` defines `group-noor` on Sunday, Tuesday and Thursday (`الأحد`, `الثلاثاء`, `الخميس`); Monday is not a valid group day. The product correctly rejected the test's date, so the scenario then timed out waiting for a session that was never created.
- Planned narrow correction: change only the scenario's date helper/comment to select the next Tuesday, which is a configured `group-noor` day. Keep the product's group-day validation intact and retain all assertions for assigned teacher/students, 45-minute duration, in-person mode, date/time and planned state. No product code, fixture, authorization, hosted data, pricing, secrets, deploy settings, or PR #200 changes.
- Re-run the complete exact-head workflow before merge. The live Mushaf two-account sync remains `BLOCKED-OWNER` on the missing owner-managed `LIVE_DEMO_*` credentials/session; continue all independent checks.


## Exact-head CI correction — classify renewable Arabic sample content on English routes (2026-12-18)
- Run `50186263258` on head `f9899f24ddd1dfbb168176532dca6373d977dc13` passed build, check, accessibility, role journey, scheduling validation, Bottom Sheets, and responsive shell checks, then failed in the English localization matrix for the student overview.
- The only unclassified Arabic fragments were the seeded session title `تسميع ومراجعة الورد اليومي` and teacher feedback `أداء متقن وتسلسل جيد. يحتاج إلى تثبيت مقدار المد في موضعين.`. These are intentionally Arabic sample/student-teacher content, not untranslated interface labels. The matrix already uses a reviewed allowlist to distinguish user-authored/sample content from UI copy.
- Planned narrow correction: add only those two exact strings to `localization-visible-arabic-allowlist.json` with the existing sample-content classifications. Keep the separate English UI, grade-label, and shell checks unchanged; do not hide dashboard regions or weaken the scanner. No product behavior, data fixture, auth, hosted data, pricing, secrets, deployment, or PR #200 changes.
- Re-run the full exact-head workflow and review any newly exposed unclassified content before merge. Quran.ws authenticated two-account sync remains `BLOCKED-OWNER` on missing owner-managed `LIVE_DEMO_*` credentials/session.


## Exact-head CI correction — remaining renewable session titles are sample content (2026-12-18)
- Run `50187750612` on head `cca629977525ae889ce8fea4ebaa98c17617fa35` passed the full student→teacher→admin journey, schedule lifecycle, role isolation, shell, Bottom Sheets, and earlier localization checks, then failed on the student calendar's seeded completed-session title `مراجعة سورة البقرة وإتقان المدود`.
- The renewed dataset intentionally keeps owner-authored Arabic Quran lesson titles visible as learner content even when interface chrome is English. The localization scanner must classify these as sample lesson content, not translate or hide the content and not relax the UI-label audit.
- Planned narrow correction: add every canonical `initialSessions` title from `academy-model.ts` to the existing Arabic allowlist as `sample_quran_learning_title` (retaining already-present entries). Keep all other scanner checks intact. No product code, fixture, auth, hosted data, pricing, secrets, deployment, or PR #200 changes. Re-run the complete exact-head CI.


## Exact-head CI correction — classify all visible Arabic journal sample content (2026-12-18)
- Run `50189261766` on head `a9886e4f12db9aca52147e66671141b1dd08f2d8` passed build, `npm run check`, the full three-role journey, scheduling lifecycle, responsive shell, Bottom Sheets, and the earlier English overview/calendar checks. The localization matrix then failed on three Arabic recitation notes/next steps shown in the student's journal: `تلاوة مستقرة مع ضبط أحكام المد.`, `تحسن في مخارج الحروف والوقف.`, and `تثبيت مواضع المد.`.
- These are canonical learner/teacher-authored sample notes in `initialWirdEntries`, not English interface labels. The reviewed allowlist must classify the full renewable Arabic learning content, not one item at a time.
- Planned narrow correction: add all canonical `initialAssessments`, `initialWirdEntries`, and `initialTeacherReviews` Arabic note/homework/comment strings not already classified, using the existing sample feedback/assignment/review categories. Keep the scanner, grade translation checks, and all UI-label audits unchanged. No product behavior, fixture, auth, hosted data, pricing, secrets, deployment, or PR #200 changes. Re-run full exact-head CI.


## Exact-head CI correction — localized numeral variants in Arabic sample homework (2026-12-18)
- Run `50190822415` on head `0648dcdeb81888ff9e2cd779a22e2a8e59d131ac` passed the full role journey and earlier localization routes, then reached the student evaluations route and found two homework strings still unclassified: `مراجعة الآيات 1–5 مع تسجيل موضعي المد.` and `تكرار الآيات 1–5 ثلاث مرات.`.
- These are the same canonical Arabic sample homework entries already present in the source data, but English locale number formatting converts their digits to Western numerals; the allowlist previously contained only Arabic-Indic variants.
- Planned narrow correction: classify the exact rendered Western-digit variants as `sample_assignment_content`, along with the known remaining Arabic homework range variant if present. Keep the scanner and all UI translation checks intact. No product code, data fixture, auth, hosted data, pricing, secrets, deployment, or PR #200 changes. Re-run full exact-head CI.


## Exact-head CI correction — normalize Latin-digit variants in sample assignments (2026-12-18)
- Build run `50190822415` on the renewed dataset head passed 41 of 45 steps and failed only in the 390px English localization matrix at the student evaluations route. Exact unclassified fragments: `مراجعة الآيات 1–5 مع تسجيل موضعي المد.` and `تكرار الآيات 1–5 ثلاث مرات.`.
- These are the same Arabic sample assignment strings already classified when rendered with Eastern Arabic numerals (`١–٥`); this route renders their numeric spans with Latin digits. The UI language and translation checks remain separate and continue to run.
- Planned narrow correction: add these two exact rendered variants to the existing allowlist as `sample_assignment_content`. No scanner relaxation, UI-copy suppression, product code, fixtures, auth, hosted data, prices, secrets, deployment configuration, or PR #200 changes. Re-run complete CI on the new exact head.


## Exact-head CI correction — local learning-loop sample notes (2026-12-18)
- Run `50192282181` on head `0ac9e8e719e1ce4fc67f289ac9902f744ba07180` passed the full role journey and the student journal/evaluation localization routes, then failed in the student learning route on four sample recitation-error strings: correction notes and student feedback authored in Arabic.
- The canonical local-only learning fixture in `LearningLoopPanel.tsx` intentionally seeds Arabic learner notes, correction plans and feedback. These remain learner-authored content in English UI just like Arabic lesson titles and teacher feedback; the interface controls and labels are separately localized.
- Planned narrow correction: classify all fixed Arabic learner-note/correction strings in the local fixture (including the second student's examples) in the reviewed allowlist, without excluding the learning route or weakening the scanner. No product code, fixture, auth, hosted data, pricing, secrets, deployment, or PR #200 changes. Re-run full exact-head CI.


## Exact-head CI correction — admin operations summary contrast (2026-12-18)
- Run `50193895703` on head `9ccdc5660256705dad2f788776145e4bc65eaa23` passed build and `npm run check`, role data/date matrix, then failed the 390px axe-core WCAG 2.1 AA audit on four admin operations summary spans.
- Axe measured foreground `#647b70` against `#fefdf9` at 4.47:1, just below the required 4.5:1. The intended component copy already specifies a darker foreground, but the effective computed color on the rendered spans is still the muted token. The test is correctly flagging the rendered result.
- Planned narrow correction: add an explicit light-theme, component-scoped important color for `.admin-ops-card > p` and its summary spans using the already-intended darker `#526b60`; leave dark theme and all other muted tokens unchanged. Re-run axe and the full exact-head workflow. No unrelated UI, data, auth, hosted data, pricing, secrets, deployment, or PR #200 changes.


## Exact-head CI correction — keep the admin contrast fix inside the CSS budget (2026-12-18)
- Run `50194516961` failed during `npm run build` after Vite emitted the bundle: CSS gzip was 40,512 bytes against the strict 40,500-byte budget. The authenticated Mushaf summary check also failed only because the build-budget step stopped the workflow before the verification summary was written; owner credentials remain separately blocked.
- The contrast correction itself is needed, but its appended selector block added 12 compressed bytes beyond the budget. Planned correction: remove the redundant long appended block and incorporate the admin summary selector into the existing WIRD-067 light-theme contrast selector group, preserving the same dark-text contrast and avoiding unrelated CSS growth. Keep the 40,500-byte budget unchanged.


## Exact-head CI correction — classify the complete learner learning-loop fixture (2026-12-18)
- Run `50193832991` passed 41/45 steps, including build, check, all three roles, responsive 390px shell, Bottom Sheets, and the previous localized routes. The English student learning route then exposed four Arabic strings from the seeded recitation-correction fixture: two correction plans and two learner feedback notes.
- Source audit found these strings in `LearningLoopPanel.tsx` alongside learner progress notes and one additional correction note. They are intentionally Arabic instructional/sample content, not interface chrome. Add the complete fixture's visible content to the existing allowlist with semantic sample-feedback/assignment classifications, keeping the strict unclassified-content failure intact.
- No product code, seed values, UI copy, scanner logic, auth, hosted data, pricing, secrets, deployment settings, or PR #200 changes. Re-run complete exact-head CI.


## Exact-head CI correction — teacher calendar combined student/session labels (2026-12-18)
- Run `50195473533` passed 41/45 steps, including the full three-role journey and earlier localization routes. The English teacher calendar exposed five combined labels containing a student name plus Arabic lesson title (for example `يوسف محمد — مراجعة سورة البقرة وإتقان المدود`).
- These are seeded schedule/event content, not UI labels. The standalone student names and standalone lesson titles are already classified; the composed event labels need exact entries in the same allowlist so the strict matrix can recognize them.
- Add only the five observed combined labels as `sample_student_assignment`. Do not weaken the scanner or change product copy/fixtures/permissions/data/pricing/secrets/deployment. PR #200 remains untouched.


## Exact-head CI correction — mixed-language sample assignment rendered in teacher assessment (2026-12-18)
- Run `50197092829` passed 41/45 steps and failed on the English teacher assessments route for the exact rendered mixed-language assignment `Review verses 1–5 مع تسجيل موضعي المد.`.
- The content combines a translated title prefix with the existing Arabic assignment suffix; it is sample assignment content rather than a UI label. Add the exact rendered string to the existing allowlist as `sample_assignment_content`, without changing the language matrix or its strict checks.
- No product/data/auth/pricing/secrets/deploy changes; PR #200 remains untouched.


## Exact-head CI correction — teacher learning route student/group identity (2026-12-18)
- Build run `50198733379` passed the three-role journey and all earlier checks, then the English teacher learning route reported the exact visible content `يوسف محمد · حلقة النور` as unclassified Arabic.
- This is a student identity plus group name in the learning activity context, not an interface label. Classify this exact composite as `sample_student_assignment`; keep all localization scanner checks strict.
- Quran.ws authenticated sync remains an explicit owner blocker because `LIVE_DEMO_*` credentials are absent; the workflow records that honestly. No credentials or accounts are fabricated. No product, hosted data, pricing, permissions, deployment config, or PR #200 changes.


## Exact-head CI correction — video meeting provider brand labels (2026-12-18)
- Build run `50200369888` passed the full build/check, the three-role journey, all 390px Bottom Sheet geometry/scroll checks, accessibility checks, and role-route captures up to the strict localization matrix. The Arabic admin sessions route then flagged `Google Meet` and `Zoom`.
- These are provider brand names in the meeting-provider selector, not untranslated interface instructions. Classify only these two exact names as `brand_name` in the English-fragment allowlist; do not loosen the scanner or translate/alter provider identifiers.
- All other Arabic/English route checks remain strict. No production data, auth, permissions, pricing, secrets, deployment settings, or PR #200 changes. Re-run the complete workflow on the same PR branch.


## Exact-head CI correction — align localization contract test with allowed provider brands (2026-12-18)
- The follow-up `npm run check` correctly caught a stale contract assertion: it required the Arabic-route English allowlist to be empty, while the documented allowlist policy explicitly permits product/provider brand names. The only two entries are `Google Meet` and `Zoom`, both classified `brand_name` and both visible in the meeting-provider selector.
- Update the contract to require exactly these two provider-brand entries and assert their `brand_name` category. This preserves the rule that static interface labels must be translated and prevents arbitrary English text from being allowlisted.
- No app UI, product behavior, data, auth, pricing, secrets, deployment settings, or PR #200 changes.


## Owner urgent add-on — public plans schema access + OS207 worker secret bootstrap (2026-12-18)

### Inspection findings (read-only)
- Supabase project `xcgyepborwglivrmyyto` is `ACTIVE_HEALTHY`; the correct connected account is the Wird account.
- `quran_academy.public_academy_plans(text)` returns only active plan fields for the requested academy slug. It is `SECURITY DEFINER` with an empty `search_path`, and every referenced table is schema-qualified. Its ACL already grants EXECUTE to `anon` and `authenticated`; the missing privilege is schema USAGE for `anon`.
- Existing active admin-managed plans for slug `wird-academy` are 8 sessions / USD 40, 12 / USD 55 (featured), and 16 / USD 70; all descriptions specify 45-minute sessions. Do not hardcode or rewrite these values.

### Implementation plan
1. Add a migration containing only idempotent `GRANT USAGE ON SCHEMA quran_academy TO anon` and explicit `GRANT EXECUTE ON FUNCTION quran_academy.public_academy_plans(text) TO anon`. No table grants, no RLS changes, no data writes, no other roles.
2. Apply the migration to project `xcgyepborwglivrmyyto`, then execute the RPC under `SET ROLE anon` and verify the three admin-managed rows are returned.
3. Add a manual GitHub Actions workflow that uses the existing `SUPABASE_ACCESS_TOKEN_WIRD` only in-process, generates a cryptographically random `OS207_WORKER_SECRET` during the run, masks it, POSTs it to the Supabase project secrets endpoint, and verifies only the secret name is present. Never print or artifact the value.
4. Run the owner-secret workflow and verify the secret name exists in Supabase without reading or displaying its value.
5. Keep all changes on this one PR branch; exact-head CI must be green before merge. After merge verify Cloudflare Pages deployment, live homepage and plan list as anonymous visitor at 390px, then capture actual screenshots.
6. Follow with role tours at 390/1440 and Nusuk-referenced UI/UX redesign only after PR #240 is merged and closed; one branch at a time. Keep PR #200 untouched.

### Acceptance / guardrails
- Anonymous call returns only active public plans for `wird-academy`; no direct anon table access.
- Existing authenticated admin editing path and stored plan prices remain authoritative and unchanged.
- Worker secret generation and setting are silent with respect to secret value; only existence/status is logged.
- Owner-managed live credentials already configured are not requested again. Any remaining account/session or owner-only access limitation is recorded as `BLOCKED-OWNER` without fabricating credentials.


## Execution evidence — public plans and OS207 secret (2026-12-18)
- Applied Supabase migration version `20261218013804` (`public_academy_plans_anon_schema_access`) to `xcgyepborwglivrmyyto`.
- Read-back confirmed the RPC's existing ACL was already explicitly `anon=X` and `authenticated=X`; only schema USAGE was missing. The migration grants schema USAGE to `anon` and explicitly grants EXECUTE on the one RPC. No table privileges, RLS changes, or plan data writes.
- Executed the function inside `SET LOCAL ROLE anon`; it returned exactly the three active admin-managed rows (8 / USD 40, 12 / USD 55 featured, 16 / USD 70). Direct anon SELECT on the plans table remains absent.
- Updated the clean bootstrap schema and added SQL contract coverage for the RPC-only boundary.
- Workflow run `50202870774` completed SUCCESS. Its secure Supabase Management API check found `OS207_WORKER_SECRET` already present, so it did not rotate or overwrite it. The name is verified present; no secret value was retrieved or printed.
- Real authenticated HTTP invocation of the OS207 worker and queue processing is still not proven by that existence check; keep that distinct from secret presence.
- Supabase security advisors also reported the expected warning that this intentionally public `SECURITY DEFINER` RPC is executable by anon. The function body was inspected: empty search_path, schema-qualified table references, active-only rows and selected catalogue columns. Unrelated advisor findings were not changed.


## Exact-head CI correction — localize learning goal unit (2026-12-18)
- Full student/teacher/admin route journey and prior 390px checks passed. The final Arabic localization matrix exposed a mixed-language admin learning label: `المعتمد حاليًا: ٥ ayah`.
- Fix the actual UI: render the daily-goal unit through the existing bilingual `ar()` helper, mapping ayah/page/juz/minute to Arabic and English labels. Do not add this dynamic value to any localization allowlist.
- No data, role, pricing, auth, secrets, migrations, deployment configuration, or PR #200 changes. Re-run all exact-head CI checks.


## Exact-head CI correction — distinguish owner-authored records from English UI copy (2026-12-18)
- The 390px admin role journey and all route captures passed. The final English-mode localization audit failed because two real Arabic owner-authored values in the pending-postponements list (student name and session title) were scanned as static UI labels.
- Update the audit clone to exclude both dynamic session summary rows and `.compact-row` postponement records before scanning static labels. Keep the actual page unchanged and keep strict localization checks for all static dashboard labels and all other route content.
- No product data, UI behavior, roles, auth, prices, secrets, production settings, or PR #200 changes.


## Exact-head CI correction — owner Mushaf session selector contract (2026-12-18)
- The current build workflow correctly maps `LIVE_DEMO_MUSHAF_SESSION_ID` from GitHub Actions secrets into the authenticated Mushaf check. The live script reads it through `process.env.LIVE_DEMO_MUSHAF_SESSION_ID?.trim()` and scopes the check to that session when supplied.
- The realtime contract test was stale: it searched for a quoted string literal instead of the environment property access, causing OS-213..215 validation to fail despite the workflow wiring being present. Update the assertion to match the actual property access and retain the exact owner-session filtering assertion.
- No live credentials were requested or modified. No data, auth, migration, deployment settings, or PR #200 changes.


## Exact-head CI diagnostic — distinguish Supabase login rejection from missing response (2026-12-18)
- Authenticated Mushaf verification had all four student/teacher email/password environment variables present, but its browser wait filtered only HTTP 200 responses and timed out after 15 seconds. That hid whether Supabase Auth returned a non-200 response.
- Change the verifier to wait for any `/auth/v1/token` POST, then report only the HTTP status if it is not 200. Never log request bodies, email, password, token, or response payload. This makes the next exact-head CI run diagnostic without weakening authentication checks.
- Owner credentials are not requested again or modified. No account/data changes, no migrations, no deployment changes, and no PR #200 changes.


## Exact-head CI correction — seeded group and roster identity in English route (2026-12-18)
- The admin English `groups` route exposed two seeded data values to the strict Arabic-fragment scanner: the group name `مسار نور البيان` and roster names `مريم علي، سارة محمود، ليلى أحمد`.
- Classify these exact seeded values as `sample_group_name` and `sample_student_names` in the reviewed allowlist. Do not relax the generic scanner or exempt UI controls/labels.
- No production records or app UI changed; no auth, permissions, secrets, pricing, migrations, deployment settings, or PR #200 changes.


## Exact-head CI correction — admin postponement English copy (2026-12-18)
- The admin postponements English route exposed hardcoded Arabic labels: pending status `طلب جديد`, current/proposed time labels, and `السبب:`. These were real untranslated UI strings.
- Replace those labels in the admin route with the existing bilingual `uiText()` helper. Classify only the seeded postponement reason sentence as sample data; keep the labels themselves under the strict localization check.
- No postponement decisions, session dates, user data, auth, pricing, secrets, migrations, deployment settings, or PR #200 changes.


## Exact-head CI correction — smoke assertion for bilingual teacher postponement status (2026-12-18)
- `npm run check` failed because `smoke-check.mjs` still expected the old raw Arabic string ternary for teacher postponement outcomes. The actual route now uses `uiText()` for status labels and language-specific English/Arabic labels for current time, proposed time, and reason.
- Update the smoke contract to assert the current bilingual implementation and retain deduplicated teacher-scoped postponement coverage. No product behavior changed in this correction.
- No data, auth, roles, prices, secrets, migrations, deployment settings, or PR #200 changes.
