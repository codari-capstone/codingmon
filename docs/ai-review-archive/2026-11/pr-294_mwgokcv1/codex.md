The background celebration flow can miss awarded badges through overlapping requests or an initial transient polling failure. Targeted tests could not run because Vitest is not installed.

Full review comments:

- [P2] Fetch a fresh badge snapshot after each completion — web/src/features/badges/BadgeCelebrator.tsx:66-70
  If another badges request is already in flight—because the badge page opened during judging or another submission just finished—`fetchQuery` joins that request even with `staleTime: 0`. Its response can predate the newly awarded badge, but the `finally` block still removes this submission from `watching`, so its celebration is missed until another submission finishes. Schedule a follow-up fetch for completions that occur after the current request started.

- [P2] Retry initial transient failures in the background watcher — web/src/features/badges/BadgeCelebrator.tsx:49-55
  If the first submission-status request returns 503 after the user leaves the result page, this watcher stops indefinitely: `submissionResultQuery` disables retries, and its polling helper returns `false` for any error without cached data. Unlike `SubmissionResultPage`, this component provides no retry UI, so server recovery alone never triggers the badge check. Give the background watcher a retry/backoff path for transient failures while retaining terminal handling for authorization and not-found errors.