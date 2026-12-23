# 390px binary evidence transfer — attempt log (2026-12-23)

## Scope and verified inputs

PR #352 head before this log: `5f170d2547757c65c4563c31618b14af23dcf2ea`.
The six exact source PNGs were extracted from workflow artifact `17617760228`, member path `nusuk-theme-matrix/baseline-<role>-<theme>-390-00-viewport.png`. They are 390×844 PNG files. Local SHA-256 and byte counts were independently computed from the extracted file bytes and match the existing manifest:

| Role | Theme | Bytes | SHA-256 |
|---|---|---:|---|
| student | light | 88465 | b013dfdf5cc299b86ea563ce8ec39dad6ee0f567e89e73715cb48678e7ac1cbe |
| student | dark | 81203 | 09e088a72712a25baa3ac4ff5a4545de5bdfec8b0a0c98cee021273f960ff049 |
| teacher | light | 84553 | f93edda5933e26840462767271e8eb6b53de2e0c881a1df5b4b607e606680c82 |
| teacher | dark | 73359 | 67b78c081096f338c3a6db28a454794b7f85a2caffb785476e221406ca6a9043 |
| admin | light | 81822 | 90d4370b042df36d4a3fad08a72a07b600c1640b7f1afb71b99b8fee9a201ff9 |
| admin | dark | 71362 | 3f300f223eb11f032537ec44aee940039369abaf31f8322a15e6d528b2812d4c |

The prior q60 WebP derivatives have different hashes and are not substitutes for these PNG source assets. No image bytes have yet been committed by this attempt.

## Channel-by-channel result

1. **GitHub Contents API (`create_file` / `update_file`) — not a binary route.** The connector contract explicitly accepts complete UTF-8 text and internally Base64-encodes that text. Supplying PNG bytes as UTF-8 is invalid/corrupt; supplying Base64 text would commit the Base64 characters, not the PNG bytes. No write was attempted through this text-only wrapper.
2. **GitHub Git Data API (`create_blob` with `encoding=base64`) — supported API, blocked by the session transfer boundary.** The connector contract accepts Base64, but the orchestration runtime cannot read `/mnt/data` or invoke local shell/container commands. The local PNG bytes therefore cannot be marshalled into the `content` argument. No blob was created; no fabricated content was sent.
3. **Remote Desktop Commander — unavailable.** `list_devices` returned: `Status: Offline`; device `49a1431e4bcb`; `Last seen: 2426h ago`. No desktop file transfer can be performed through this device.
4. **Browser Use / Cloud Browser — deliberately not invoked.** Owner instruction explicitly excludes the pending Browser Use card.
5. **Notion / Figma / Slack signed upload — not a repository write path.** These flows require raw-byte HTTP PUT to short-lived upload URLs. This session has no raw HTTP PUT/file-forwarding action that can read the local container files; these integrations also do not create Git blobs/trees/commits.
6. **Vercel file/blob upload tools — not a Git repository path.** They store deployment/session/blob artifacts, not commits in this repository. No detached copy was represented as Git evidence.
7. **Local extracted files / ZIP / workflow artifacts — source bytes available locally, not committed.** Their presence does not change repository state. The six source PNGs and their hashes were confirmed locally, but not from GitHub after commit because no commit exists.
8. **Personal Library — previous attempt failed on storage limit**, and the Library is not a Git write path.

No channel produced a successful Git binary write. No GitHub-readback SHA-256 verification exists; do not treat the locally verified hashes as proof of repository storage.

## Debt and permanent resolution

- **Missing deliverable:** six binary PNG files, exactly as listed above, committed under `docs/evidence/assets/2026-12-23/390/role-home/` on this PR branch, with a follow-up read of each file from GitHub and SHA-256 equality against the manifest.
- **Permanent alternative:** owner re-enables the Desktop Commander device that contains the assets, or provides an approved raw-binary transfer route that can pass local file bytes to GitHub Git Data API. Then create six Base64 Git blobs, add them to one tree, commit, advance this same branch with expected-head protection, fetch each committed blob, and recompute SHA-256 from the fetched bytes.
- **Owner:** project owner / device administrator (Boss) to make the source device or approved transfer route available; assistant executes the Git commit and GitHub readback verification.
- **Closure deadline:** **2026-12-23 07:10 EET** (owner-provided deadline for this WIP item). This deadline is recorded as the requested target, not as a completed outcome.
- **PR remains Draft and must not merge** until all six binary files are in Git and all six Git-readback hashes match.

## Unchanged project guardrails

- PR #352 remains the only active branch/work item; no merge, deploy, or production write.
- PR #200 untouched.
- Nusuk comparison remains `not_signed_off`.
- Evidence map remains 16 confirmed / 10 partial / 3 blocked. No partial item is promoted without separate qualifying evidence.
- No product development or UI implementation was performed.


## Readback addendum — 2026-12-23 06:47 EET

The binary transfer was subsequently completed by commit
`f93fc95f438fb2a33e346937258bd4b5a9de5334` on this same PR branch. The six
PNG paths listed below now exist in Git. Each file was fetched back from
GitHub using the Contents API (base64 response decoded after removing API
line wrapping), and SHA-256 plus byte length were recomputed from the returned
bytes. All six readbacks match the manifest exactly:

| Role | Theme | Git path suffix | Readback bytes | Readback SHA-256 | Result |
|---|---|---|---:|---|---|
| admin | dark | `baseline-admin-dark-390-00-viewport.png` | 71362 | `3f300f223eb11f032537ec44aee940039369abaf31f8322a15e6d528b2812d4c` | MATCH |
| admin | light | `baseline-admin-light-390-00-viewport.png` | 81822 | `90d4370b042df36d4a3fad08a72a07b600c1640b7f1afb71b99b8fee9a201ff9` | MATCH |
| student | dark | `baseline-student-dark-390-00-viewport.png` | 81203 | `09e088a72712a25baa3ac4ff5a4545de5bdfec8b0a0c98cee021273f960ff049` | MATCH |
| student | light | `baseline-student-light-390-00-viewport.png` | 88465 | `b013dfdf5cc299b86ea563ce8ec39dad6ee0f567e89e73715cb48678e7ac1cbe` | MATCH |
| teacher | dark | `baseline-teacher-dark-390-00-viewport.png` | 73359 | `67b78c081096f338c3a6db28a454794b7f85a2caffb785476e221406ca6a9043` | MATCH |
| teacher | light | `baseline-teacher-light-390-00-viewport.png` | 84553 | `f93edda5933e26840462767271e8eb6b53de2e0c881a1df5b4b607e606680c82` | MATCH |

**Binary preservation debt: CLOSED by Git commit + GitHub readback (6/6).**
The failed/blocked channel history above is retained as historical record; it
describes the state before the owner-provided approved raw-byte route was used.
No failed attempt was deleted or rewritten. This addendum supersedes only the
old current-state statements that said the six PNGs were still absent from Git.

This readback proves repository byte preservation only. It does not sign off
Nusuk parity and does not close any of the ten partial evidence-map items.
Map remains 16 confirmed / 10 partial / 3 blocked; `parityStatus=not_signed_off`.

At the time this addendum was written, CI for commit
`f93fc95f438fb2a33e346937258bd4b5a9de5334` was not yet fully complete:
TypeScript build was in progress, OS-213..215 Live Mushaf had succeeded, and
Live production role and Mushaf verification was skipped. Skipped is not
passed. PR #352 therefore remains Draft pending checks on the final updated
head; no merge, deploy, or live-production claim is made here.
