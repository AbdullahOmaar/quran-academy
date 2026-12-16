# Mobile UI/UX follow-up — 2026-12-16

## Inspection findings (read-only)
- PR #207 is the sole active implementation branch; continue it in place. PR #200 is explicitly excluded.
- The public home mobile rule in 05-public-and-admin-states.css currently uses clamp(2rem,10vw,3rem), which produces 39px at a 390px viewport and explains the oversized hero title.
- The login title has a 32px mobile rule in 00-base-and-public.css, matching the reported 32px issue.
- Student home renders the achievements block immediately after the next-class card, before the attendance/Wird summary and progress metrics; the first viewport is consequently dominated by achievements.
- Teacher home currently puts a full weekly availability editor between the next class and the missing-assessment alert. That editor is too dense for the dashboard and belongs on a dedicated schedule/availability page.
- Teacher student rows already expose separate profile and assessment callbacks; preserve that separation and make the actions explicit in the card UI.
- Teacher assessment entry is currently an expanded disclosure with many fields. Keep it bounded as a Bottom Sheet with internal scroll, and ensure the persistent bottom navigation remains visible.
- Existing session countdown / MeetingJoinControl already gate meeting entry by session state/time; preserve rather than duplicate the timing rules.

## Design plan (Nusk reference)
- Type scale at mobile: public hero 30–32px; login title 26–28px; dashboard page title 22–24px; section title 16–18px; card title 14–16px; body 13–14px; metadata 11–12px. Use named tokens and scoped selectors; never global element font rules.
- Student home: compact greeting, then next class as the dominant first card (date/time, countdown, details, join control); then three small learning stats and a compact progress summary; move badges/achievements below these sections so they cannot consume the first viewport.
- Teacher home: show today's classes and immediate join/open actions first; show missing-assessment count as a clear actionable alert directly below; keep summary metrics compact. Move weekly availability to a dedicated schedule page linked from the calendar. Preserve the fixed private teacher-space link but do not let it outrank today's work.
- Teacher students: the profile card opens the student's profile; a distinct assessment action opens the assessment flow. No card-wide ambiguous action.
- Assessment entry: bounded Bottom Sheet, max-height within viewport, internal scrolling, bottom padding above fixed nav. If future requirements add more fields, promote to a dedicated page.
- Keep Arabic/English and light/dark behavior; all copy and labels remain bilingual. Keep real data only and preserve role scoping.

## Files and acceptance
- apps/web/src/App.tsx: reorder student home; make teacher dashboard today-first; relocate weekly availability; make teacher student actions explicit.
- apps/web/src/styles/05-public-and-admin-states.css: scoped typography tokens and responsive dashboard/sheet treatments.
- apps/web/scripts/os-ux-mobile-hierarchy.test.mjs: regression contracts for type scale, student first-screen order, teacher priority order, availability placement, and separate student actions.
- apps/web/package.json: include the new test in npm run check.
- Acceptance: npm run check, npm run build, full PR checks on the exact latest head; merge PR #207; confirm automatic Pages deployment; verify live 390px home, login, student, teacher, admin with actual screenshots. No live claim from source inspection or demo fixtures alone.
