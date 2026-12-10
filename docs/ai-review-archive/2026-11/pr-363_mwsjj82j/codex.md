The migration can irreversibly erase another tab’s unsubmitted work. The new draft lifecycle also leaves stale code after reloads, missed logout notifications, and overlapping submissions, and a failed retry lookup can open the wrong code.

Full review comments:

- [P1] Preserve other tabs’ drafts during the storage migration — web/src/features/solve/savedCode.ts:261-261
  After deployment, opening the problem list in a new tab deletes every legacy `solve:` key from the shared `localStorage`, without migrating any of them because the navigation is not a reload. If an existing solve tab then refreshes, its unsubmitted code is gone. Migrate drafts in the context of the solve tab that needs them rather than letting an unrelated page delete the origin-wide keys.

- [P2] Resume verdict tracking for held submissions after reload — web/src/features/badges/BadgeCelebrator.tsx:91-93
  If the user leaves the result page while grading is pending and reloads another page, `BadgeCelebrator` loses the mutation history that populates its watch list. The held submission ID survives in `sessionStorage`, but nothing checks it, so reopening the problem can show already-judged code until the user happens to revisit that result. Reconcile persisted submission IDs after reload or before using their code to open the editor.

- [P2] Recover provisional submissions whose POST response was lost — web/src/features/solve/savedCode.ts:152-153
  Reloading before the POST returns leaves this record with `submissionId: null`: the old document can run neither `markHeldSubmission` nor the failure rollback. Even opening the completed result cannot clear it, because `forgetJudgedCode` requires an exact ID match. On startup, reconcile provisional records or return them to ordinary draft handling so the code survives the reload without becoming permanently exempt from cleanup.

- [P2] Persist logout invalidation for tabs that miss the broadcast — web/src/features/solve/savedCode.ts:221-223
  If a tab with held code is visiting another origin when logout or account deletion happens, it has no active listener for this message. On its next visit, startup deliberately preserves held keys, so the code remains in browser storage despite the clear operation. Record a shared clear generation and check it on startup and page restoration, retaining the broadcast for immediate cleanup in active tabs.

- [P2] Clear abandoned drafts on cross-document Back navigation — web/src/features/solve/savedCode.ts:262-264
  Typing code, navigating to another site in the same tab, and pressing Back restores the unsubmitted draft. The departure does not unmount React, and the return either has navigation type `back_forward` or restores the live editor from the back-forward cache without running startup at all. Handle both history restoration paths so leaving the solve screen discards the draft while a genuine reload still preserves it.

- [P2] Avoid restoring a submission judged during a later POST — web/src/features/solve/savedCode.ts:155-158
  If submission A is still grading when the user sends B for the same problem and language, B replaces A’s held record. If A completes while B’s POST is pending, its cleanup sees B and does nothing; if B then fails, this rollback restores the already-judged A. Track the provisional attempt separately so its failure removes only B and cannot undo a verdict received in the meantime.

- [P2] Distinguish retry fetch failures from an ordinary solve visit — web/src/features/solve/SolvePage.tsx:383-387
  If loading the selected retry submission fails after a refresh, `retried` becomes `null` and `Workspace` falls back to `readSavedCode`. With a different held submission for the same problem and language, the editor silently opens that other submission’s code and enables Submit. Surface a retry action for transient failures and make any fallback explicit rather than presenting unrelated code as the selected retry.