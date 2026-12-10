The retry flow can expose one account's submitted source to another through browser history. It also fails to restore the intended submission in new tabs or with stale local drafts, and clearing the draft removes the normal recovery path for a first submission that cannot be judged.

Full review comments:

- [P1] Keep private submission code out of browser history state — web/src/features/solve/solvePath.ts:32-32
  A retry history entry contains the full source but no owner. On a shared browser, if the first user leaves the retry page and logs out elsewhere in the app, `useLogout` clears drafts and the query cache but not that earlier history entry. A second signed-in user who goes Back to it will see the first user's code in `Workspace` if they have no draft of their own. Store only a submission ID and resolve it through the owner-checked result endpoint under the current session.

- [P2] Keep a recovery path for first submissions that cannot be judged — web/src/features/solve/submitQuery.ts:65-65
  If the first submission for a problem ends in `JUDGE_ERROR`, this cleanup has already removed its draft, but the problem is absent from submission history. The [history contract](contracts/openapi.yaml#L1009-L1014) explicitly makes the per-problem screen show “no history” in that case. Once the user leaves the result page, reopening the problem gives them starter code and the history UI cannot lead them back to their source. Keep an owner-scoped reference to the accepted submission, or make these results discoverable in history before relying on it for recovery.

- [P2] Make retry links work when opened in a new tab — web/src/features/result/nextActions.ts:33-34
  Opening a retry link in a new tab follows only its `href`, which identifies the problem and language but not the submission. React Router does not transfer `state` on that navigation. Since the matching draft has now been deleted, the new tab opens starter code instead of the submitted code. Include the submission ID in the retry URL for both the result actions and the hint link so users can keep the result or hints open alongside the editor.

- [P2] Distinguish a newer draft from an unrelated older draft — web/src/features/solve/SolvePage.tsx:109-112
  The presence of any local draft suppresses the selected submission, even though `readSavedCode` contains no timestamp or submission identity. For example, a student who leaves a draft on one device, submits a newer solution on another, then opens that result's “fix code” link on the first device gets the old draft rather than the code the hints describe. Track which submission the draft was edited from, or offer a choice when the two versions differ, without deleting the unsent draft.