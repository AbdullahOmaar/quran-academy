# Owner UX — forms, dashboards and profile cards

All screen forms are wrapped in native details/summary disclosures with a closed default state. The login form, student proof submission, admin notifications, invoices and certificates use the same affordance. The responsive browser test explicitly opens the login disclosure before entering demo credentials.

Student, teacher and admin overview pages receive actual dashboard metrics with responsive spacing. Person cards are general-information summaries; profile details/actions appear only when the card is expanded. Dark-mode rules are included for the new surfaces.

CI repair: removed an extra closing brace from the existing certificate print stylesheet and adapted the responsive screenshot login path to the new closed-by-default login disclosure. No CI or 390px screenshot evidence has been recorded yet for the repaired head. PR remains Draft; no merge/deploy without owner approval.
