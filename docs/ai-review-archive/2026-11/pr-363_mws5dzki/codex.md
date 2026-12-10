The new storage lifecycle can erase active work without navigation and leave source behind after logout or account deletion. Verdict cleanup also loses track of pending submissions across reloads and can delete the wrong draft when an older result is opened.

Full review comments:

- [P1] Tie draft deletion to navigation, not workspace unmount — web/src/features/solve/SolvePage.tsx:105-109
  If a stale problem query fails to refetch after reconnecting, `Component` renders `ErrorState` and unmounts `Workspace`. This cleanup then deletes the user's edits even though they never left the solve URL; retrying opens starter code. The reverse also happens: typing `/problems` into the address bar leaves the solve page without running React cleanup, so the abandoned draft reappears. Track actual solve-page visits and distinguish a reload from a departure instead of treating unmount as the deletion signal.

- [P1] Purge drafts in other tabs on logout or account deletion — web/src/features/solve/savedCode.ts:119-122
  `sessionStorage` belongs to one tab, so `clearSavedCode()` no longer clears the browser's drafts when logout or account deletion happens in a different tab. The existing `codingmon-session` listener drops the other tab's token but leaves its stored source intact, including after account deletion contrary to [MY-04](docs/feature-spec.md#L156). Propagate an explicit draft-purge signal to the other tabs without treating ordinary session expiry as a purge.

- [P1] Migrate the active draft when switching storage backends — web/src/features/solve/savedCode.ts:39-39
  A user editing a problem on the previous version loses their draft from the editor the first time they refresh into this version: the only copy is in `localStorage`, but this read returns `null` and the editor opens starter code. The legacy cleanup on logout removes that copy without ever offering it back. Migrate the matching user/problem/language draft on upgrade before falling back to starter code.

- [P2] Exclude retained submissions from abandoned-draft cleanup — web/src/features/solve/savedCode.ts:129-132
  Submit code, follow the problem-title link while judging is in progress, then leave the editor without editing. The new `Workspace` has `accepted.current === false`, so this prefix removal deletes the already-submitted code along with ordinary drafts. If judging ends in `JUDGE_ERROR`, nothing restores it. Track which stored entry belongs to an accepted submission and exclude that unchanged entry when discarding work from a later editor visit.

- [P2] Resume pending verdict checks after a tab reload — web/src/features/badges/BadgeCelebrator.tsx:91-93
  If the user leaves a still-pending result for the problem list and reloads there, the draft survives but `BadgeCelebrator`'s mutation cache and `watching` list do not. No result page is mounted either, so a subsequent `COMPLETED` verdict never clears the draft and opening the problem from the list restores already-judged code. Persist pending submission IDs in the tab and resume or reconcile their verdicts after reload.

- [P2] Match verdict cleanup to the submission that owns the draft — web/src/features/result/SubmissionResultPage.tsx:288-291
  Opening any completed result from history runs this effect, even if that result is not the submission whose draft is being retained. For example, resubmit identical source and visit the older completed result while the new one is queued: the source comparison succeeds and deletes the new submission's draft before its verdict. Check the retained submission ID as well as the source before deleting it.

- [P2] Keep the retry reference recoverable while submitting — web/src/features/solve/submitQuery.ts:64-68
  When a user resubmits retry code without editing it, the history entry is its only local reference. `onMutate` clears that entry before the POST completes, while `keepUntilJudged` runs only on success. Reloading during a slow POST destroys the in-memory restore callback, so the editor opens starter code even if the POST failed. Preserve a reload-safe reference until acceptance is known, without putting source text back into history.

- [P2] Handle authorization failure when fetching retry code — web/src/features/solve/SolvePage.tsx:339-342
  The new submission query ignores `submission.error`. If it receives a final 401 while the current-user and problem queries are still cached, `RequireAuth` continues to regard the user as logged in and the editor opens with starter code or stale cached submission data. Pass this query's authorization failure to `forgetSessionIfUnauthorized`, as `SubmissionResultPage` does, rather than treating it as missing retry code.

- [P3] Seed the draft before mounting the StrictMode regression test — web/src/features/solve/SolvePage.test.tsx:339-345
  StrictMode replays the mount effects before this test types any code. Even if that replay deleted every existing draft, typing afterward would create a new one and the assertion would pass. Store a draft before `renderSolve`, let the cleanup timer run, and assert that the untouched draft is still in storage.