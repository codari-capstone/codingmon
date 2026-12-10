The patch polls indefinitely after terminal HTTP errors, fails to restore the submitted language on retry, and omits accessible completion announcements. Full frontend tests could not be run because dependencies are not installed.

Full review comments:

- [P2] Stop polling after terminal request errors — web/src/features/result/resultQuery.ts:38-41
  When the endpoint returns 404, `data` remains undefined, so this callback continues returning the polling interval. TanStack Query's `retry: false` disables retries within a fetch, not interval-driven refetches. Consequently, an absent or inaccessible submission generates another failing request every second while the error screen remains open. Return `false` for terminal request errors and extend the 404 test beyond one polling interval.

- [P2] Restore the submitted language when returning to the editor — web/src/features/result/nextActions.ts:35-37
  After an unsuccessful C++ submission, this link remounts `SolvePage.Workspace`, which initializes `chosen` to null and selects the first supported language, Python. Because saved drafts are keyed by language, users see the Python starter code or a different draft instead of their C++ solution. Carry `result.language` through the navigation and use it to initialize the editor selection; the current Python-only round-trip test misses this case.

- [P2] Announce the final verdict through a persistent live region — web/src/features/result/SubmissionResultPage.tsx:19-21
  When polling transitions to `COMPLETED`, this return removes the only `role="status"` region, while `Verdict` renders the result in an ordinary paragraph. Screen-reader users therefore receive progress announcements but no notification that grading finished or what the verdict was. Keep a live region mounted across the transition and update its contents with the final verdict.