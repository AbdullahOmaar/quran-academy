# WIRD-051 — Assisted recitation provider decision record

Date: 2026-12-16
Status: **No provider selected; no student audio leaves the academy.**

## Decision boundary
The current production-safe path is teacher-led manual recitation review. Do not upload learner audio to a hosted provider, create provider credentials, enable an SDK, store third-party audio URLs, or accept an automatic score until the academy owner approves the provider, privacy terms, consent flow and cost ceiling.

## Alternatives to evaluate (not vendor endorsements)

| Approach | What it can do | Main risks / work | Current disposition |
|---|---|---|---|
| Manual teacher review | Teacher listens and records the existing structured assessment and error ledger. | Human time; no automatic transcription. | **Available now; complete fallback.** |
| Self-hosted speech recognition | Can produce draft transcription/alignment hints inside an academy-controlled environment. | Hosting/GPU cost, model operations, Arabic/classical-recitation mismatch, tajweed/riwayah accuracy, retention and access controls. A transcript is not a recitation grade. | Research only; no audio pipeline. |
| Specialist Quran-recitation service (including Tilawa-class products) | May offer Quran-aware feedback beyond generic speech-to-text. | Supported riwayat, child-data terms, data location, deletion guarantees, model training, accuracy evidence, pricing and contract terms are not verified. | Vendor diligence required; no selection. |
| Generic hosted speech API | May provide Arabic speech transcription or timestamps. | Not a verified Quran/tajweed evaluator; audio leaves the academy boundary and provider terms/costs are unknown. | Not approved for learner audio. |

## Required vendor diligence
1. Supported riwayat and evidence for Quranic pronunciation/tajweed, not generic Arabic transcription accuracy.
2. Data residency, subprocessors, retention, deletion SLA, encryption, breach notice and model-training use.
3. Treatment of minors, consent, age controls and lawful basis.
4. Whether raw audio, transcripts, embeddings and derived scores are retained separately.
5. Per-minute/per-user pricing, minimum commitments, overages, currency/tax and a hard monthly spend ceiling.
6. Human review, explainability, confidence thresholds, correction workflow and prohibition on automatic pass/fail.
7. Contract, DPA, security documentation, export/deletion process and instant disablement.

## Owner decisions required
- Choose a provider only after evidence above is available.
- Approve a monthly and per-student cost ceiling.
- Approve consent wording, retention/deletion policy and availability to minors.
- Explicitly authorize the first controlled pilot and scope.

## Implementation status
- Existing teacher assessment remains authoritative.
- External student-audio upload is not implemented.
- No automatic scoring or grade changes exist.
- Manual teacher review remains the complete safe workflow.
- This record does not claim live vendor research, verified prices, legal approval or validated provider capabilities.
