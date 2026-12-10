Switching languages after Retry can leave the editor permanently loading. The new storage lifecycle also loses drafts during password changes and migration, and can retain or delete the wrong submitted code after navigation or reload.

Full review comments:

- [P1] Keep the editor available when switching languages after Retry — web/src/features/solve/SolvePage.tsx:369-369
  Open a completed submission with Retry and no saved draft, then switch languages. `setSearchParams` replaces the location without its retry state, but `needsSubmission` stays `true` from the initial render. The query switches to submission `0`, which is disabled and stays pending, so this condition replaces the editor with a loading screen indefinitely. Gate loading on an active retry request, or retain the initial retry identity across language changes.

- [P2] Resume verdict tracking after a page reload — web/src/features/solve/submitQuery.ts:70-74
  If a user leaves a pending result for the problem list and reloads there, the held source survives but the mutation record that `BadgeCelebrator` watches does not. No result page is mounted to observe completion either. Reopening the problem can therefore show an already-judged answer until the user revisits that exact result. Persist the accepted submission ID with the held source and reconcile its status after reload.

- [P2] Match verdict cleanup to the submission that owns the draft — web/src/features/result/SubmissionResultPage.tsx:289-291
  Opening any completed result runs this effect, including a result opened from history. If the user resubmitted identical source and the newer submission is still pending or ended in `JUDGE_ERROR`, visiting the older result deletes the newer submission’s saved copy: `forgetJudgedCode` compares the source, problem and language, but not the submission ID. Check the held submission ID before clearing it, in addition to checking that the code has not been edited.

- [P2] Honor the selected retry when only a different submission is held — web/src/features/solve/SolvePage.tsx:327-330
  If submission A is awaiting judgment and the user clicks Retry on submission B for the same problem and language, `readSavedCode` can return A’s held source even when there is no unsubmitted edit. That suppresses the lookup for B, and the editor opens A instead. Distinguish editable drafts from held submissions when choosing the retry source; only a newer edit or a hold for B should take precedence over the selected result.

- [P2] Preserve drafts when a password change ends the session — web/src/features/solve/savedCode.ts:202-203
  `PasswordForm` calls `endSession()` after a password change and explicitly preserves solve code so the user can continue after signing in again. That call also broadcasts `ended`. This listener clears drafts in other solve tabs and, because it uses a separate `BroadcastChannel` object from the sender, in the originating tab as well. Send a distinct draft-purge notification for explicit logout and withdrawal rather than treating every session end as a purge.

- [P2] Invalidate saved code in tabs that miss the logout broadcast — web/src/features/solve/savedCode.ts:200-203
  If a tab containing held code is on another site when logout or account deletion occurs, it has no active listener to receive this one-shot message. Its `sessionStorage` survives, and startup deliberately skips held keys, so returning to the app leaves the previous account’s source in browser storage. Record a durable purge marker that each tab checks on startup and restoration, using the broadcast for immediate cleanup in live tabs.

- [P2] Clear abandoned drafts on cross-document Back navigation — web/src/features/solve/savedCode.ts:184-185
  Typing code, navigating to an external site in the same tab, and pressing Back restores the unsubmitted draft. React never unmounted the solve route on departure, and the returning document either has navigation type `back_forward` or is restored from the back-forward cache without running startup at all. Handle document departure and restoration as well as SPA unmounts, while preserving drafts on an actual reload or authentication round trip.

- [P2] Avoid deleting another open tab’s draft during migration — web/src/features/solve/savedCode.ts:183-183
  During rollout, a user can have an old-version solve tab with its draft in `localStorage` and open the updated problem list in a second tab. The second tab removes every legacy draft without migrating any on a normal navigation. Reloading the original solve tab then loses its code, even though the user never left that editor. Scope migration and removal to drafts claimed by the reloading solve page rather than consuming shared keys on unrelated page loads.