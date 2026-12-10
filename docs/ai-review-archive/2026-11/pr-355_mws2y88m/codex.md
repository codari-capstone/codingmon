Draft recovery fails across reloads, and retry navigation can open the wrong code or leave private source in browser history after logout. These affect the core save-and-retry behavior introduced by the patch.

Full review comments:

- [P1] Preserve pending draft recovery across reloads — web/src/features/badges/BadgeCelebrator.tsx:92-95
  If the user refreshes after the submission is accepted but before judging finishes, the draft has already been deleted and `BadgeCelebrator` loses the mutation ID it was watching. A later `JUDGE_ERROR` therefore never restores the draft, even if the refreshed result page displays that status. A failed first result fetch also drops the ID. Persist a user-scoped pending submission ID until its terminal result is reconciled so recovery meets [SOLVE-11](docs/feature-spec.md#L66) without relying on the badge watcher's lifetime.

- [P2] Keep submitted source out of browser history — web/src/features/solve/solvePath.ts:36-37
  Following a retry link writes the full source into the tab's history entry. The user-ID check prevents another account from rendering it in the editor, but logout and account deletion clear only the query cache and saved-code storage; they cannot erase earlier history entries. The source therefore remains locally readable on a shared browser, contrary to the [account-deletion guarantee](docs/feature-spec.md#L156). Pass a submission ID instead and resolve its source through the owner-checked result endpoint.

- [P2] Make retry links work when opened in a new tab — web/src/features/result/nextActions.ts:33-34
  Opening “Retry” or “Fix code” in a new tab follows only the `href`, which identifies the problem and language but not the submission. React Router's `state` is not transferred, and the submitted draft has been cleared, so the editor opens starter code instead. The same state is lost if the user switches languages and refreshes before editing. Include the submission ID in retry URLs and preserve it across language changes; ordinary problem links can remain unchanged.

- [P2] Clear retry state on the entry that initiated the submission — web/src/features/solve/submitQuery.ts:67-67
  `dropRetryState()` operates on whichever history entry is current when the POST resolves. If the user navigates away while the request is pending, the original retry entry keeps its stale code; if they have opened another retry, that unrelated entry loses its code instead. Bind cleanup to the originating entry when the submission starts rather than mutating the current entry unconditionally on success.

- [P2] Distinguish recovered submissions from newer user edits — web/src/features/solve/SolvePage.tsx:109-112
  A saved draft is not necessarily newer than the submission being retried. If versions A and B of the same problem and language are both awaiting judgment, A can end in `JUDGE_ERROR` after B was accepted and restore A into the empty draft slot. Clicking “Fix code” on B then opens A because this check gives every saved value precedence. Track which submission an automatically restored draft came from so it cannot mask the selected submission, while still preserving genuine subsequent edits.

- [P3] Wait for judge-error handling before checking the saved draft — web/src/features/badges/Badges.test.tsx:474-476
  `submitLikeSolvePage` waits for the submission POST, not for the result watcher. If the watcher takes longer than 300 ms, this assertion passes against the pre-seeded draft even if the recovery handler would overwrite it. Wait for an observable event after restoration, such as the badge request that the same effect starts, before checking storage.