The patch clears accepted drafts, but judge-error recovery depends on an uninterrupted in-memory watcher. Retry navigation can also open the wrong code or no submitted code at all, while leaving plaintext source in browser history after logout.

Full review comments:

- [P1] Keep pending submissions recoverable across reloads — web/src/features/badges/BadgeCelebrator.tsx:92-95
  Refreshing or closing the tab after the submission is accepted drops the mutation cache that `BadgeCelebrator` watches, but `forgetSubmittedCode` has already deleted the draft. If the submission later ends in `JUDGE_ERROR`, nothing restores it. When this was the problem’s only submission, it is also absent from the problem-history list. Persist the pending submission ID per account and resume checking it on return; remove it only after handling a terminal result, not after a failed first poll.

- [P2] Keep submitted source out of browser history — web/src/features/solve/solvePath.ts:36-38
  If a user follows Retry, leaves the editor without resubmitting, and logs out from another page, the earlier history entry still contains the full source. `useLogout` clears the query cache and saved drafts, but cannot clear that entry. The user-ID check prevents the next account’s editor from displaying the code; it does not remove the plaintext from a shared browser. Carry a submission ID instead and resolve it through the owner-checked submission endpoint.

- [P2] Make retry links work when opened in a new tab — web/src/features/result/nextActions.ts:33-34
  Opening Retry or Fix Code in a new tab sends only the link’s `href`, not its React Router state. Since acceptance now clears the draft, a user keeping the result or AI hints open beside the editor gets starter code instead of the submission. Put the retry submission ID in the URL and preserve it when `setChosen` replaces the search parameters; otherwise switching languages and refreshing can lose the retry context too.

- [P2] Distinguish older drafts from edits made after submission — web/src/features/solve/SolvePage.tsx:109-112
  A non-null draft is not necessarily newer than the selected submission. For example, a student can leave a draft on one computer, submit a later version on another, then return to the first computer and select Fix Code from that submission’s analysis. This condition silently opens the old draft, so the hints refer to different code. Compare draft provenance or offer a choice when the two versions differ, without discarding the local draft.

- [P2] Scope retry cleanup to the entry that initiated submission — web/src/features/solve/submitQuery.ts:67-67
  If the user navigates away while the POST is pending, this mutation’s `onSuccess` still runs, but `dropRetryState()` operates on whichever history entry is current at that moment. It can leave the submitted entry untouched or erase a different retry entry reached before the response. Associate cleanup with the initiating entry or retry token and do not modify an unrelated entry when the request completes.

- [P3] Wait for judge-error handling before asserting draft preservation — web/src/features/badges/Badges.test.tsx:474-476
  `submitLikeSolvePage` waits for acceptance, not for the result watcher to handle `JUDGE_ERROR`. If that handling takes more than 300 ms, the assertion passes against the value seeded before submission even if the restore logic would overwrite it. Wait for an observable event after restoration, such as the subsequent badge fetch, before checking the draft.