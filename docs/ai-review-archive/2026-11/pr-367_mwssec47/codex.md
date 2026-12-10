The new retention logic still loses drafts under specific response timings and full-page navigations. The retry fallback also discards a locally held copy even when its submission ID matches the requested one.

Full review comments:

- [P2] Capture pending submissions before deferred cleanup — web/src/features/solve/savedCode.ts:246-246
  `SolveProblem` defers `forgetProblemDrafts` with `setTimeout(0)`. If the POST fails after unmount but before that timer runs, `useSubmit.onError` releases the held entry first. This predicate then sees no pending submission and deletes the draft, even though the user left before the response. Capture which draft needs protection at unmount rather than consulting the held entry only when the timer fires.

- [P2] Keep unanswered code recoverable until its editor reopens — web/src/features/solve/savedCode.ts:271-274
  `releaseUnansweredHeld()` runs on every document load, including navigation to an unrelated page. If a user submits, enters `/problems` in the address bar before the response, then enters `/problems/1` to resume, the first load converts the held copy to a draft and the second load deletes that draft before the editor reads it. Keep the recovery copy until its problem is reopened, while still converting it to a draft on an in-place reload.

- [P2] Restore held code when its ID matches the retry — web/src/features/solve/SolvePage.tsx:160-162
  A failed retry lookup does not mean the held code belongs to a different submission. For example, a `JUDGE_ERROR` submission retains its code and ID locally. If the user reloads its retry page and the submission GET fails, this branch opens starter code even though the exact requested source is available. Match the held `submissionId` against the retry ID and exclude only unrelated or unidentified copies.

- [P3] Preserve an unedited retry when submission fails after leaving — web/src/features/solve/savedCode.ts:243-246
  Skipping deletion only protects an existing draft. Code opened through Retry is intentionally not written to the draft key until edited. If the user submits it unchanged, navigates away, and the POST fails, `releaseCode()` removes the new held copy and `holdRetryState()` cannot restore the old history entry from another page. Going back opens starter or unrelated code. When leaving with an unanswered POST and no draft, preserve the outgoing source as a draft before rollback can remove it.