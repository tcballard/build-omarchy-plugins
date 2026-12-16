---
name: omarchy-plugin-publish
description: Prepare or submit an Omarchy plugin marketplace issue, and handle listing reviews, preview updates, QA delisting and repository migrations. Use for current form, category, tags, exact issue body, owner attestations and reviewed SHA; use release for versioned assets and test for validation evidence.
---

# Prepare or submit an Omarchy marketplace listing

Choose the route before drafting anything.

- **New listing**. Check for a committed root preview at the candidate SHA, including for service-only plugins. Run release preflight with `--new-listing`. Stop before drafting if the capture is missing or invalid.
- **Already listed, GIF only**. Commit `preview.gif` at the repository root on the default branch. Let the daily refresh pick it up and check the result. No ticket is needed. This does not verify a newer code snapshot.
- **Listing at risk, renamed or delisted**. Use the [QA and recovery table](references/marketplace-submission.md#qa-and-recovery). Check migration eligibility before changing any ID. Fix a delisted plugin before submitting under a fresh ID.

Read [marketplace submission](references/marketplace-submission.md) for the pinned contract. Before a remote submission/update, verify the current official destination, form, trigger and target SHA. If upstream is unavailable, prepare a draft and mark the contract unverified.

Inspect the root manifest, README, licence, preview and release evidence. Require public source, permanent non-`omarchy.*` ID, dependencies and install/removal instructions. Reconcile release preflight findings with actual code; compatibility checks do not settle security review.

For a new submission only, resolve `<skill-dir>` to this skill's directory and draft locally.

```bash
python3 "<skill-dir>/scripts/prepare_submission.py" \
  --plugin-dir /absolute/path/to/plugin --category "Developer Tools" \
  --tag quickshell --tag bar
```

Read [review response](references/review-response.md) for findings, exact-SHA consistency, duplicates and distributed payloads. Read [submission options](references/submission-options.md) for optional baseline tooling and update distinctions. Use existing authenticated capabilities; never extract or copy credentials.

Show the exact title/body, destination and candidate. Obtain owner confirmation of checklist attestations unless explicitly supplied already; preparing a listing does not establish ownership or authorize posting. Follow the maintainer's update/resubmission mechanism rather than opening duplicates or guessing triggers.

For preparation, return the draft and unresolved evidence/attestations. For authorized submission, read back the issue and report URL/status. Listing, exact-snapshot verification and current upstream are separate states; submission is not approval or a security audit.
