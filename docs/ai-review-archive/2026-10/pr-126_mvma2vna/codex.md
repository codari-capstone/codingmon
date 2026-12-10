Initial retryable failures can leave the result screen loading indefinitely without error feedback. Tests could not run because frontend dependencies, including Vitest, are not installed.

Review comment:

- [P2] Show initial fetch failures when no result is cached — web/src/features/result/SubmissionResultPage.tsx:126-129
  When the initial result request repeatedly returns 5xx or encounters network failures, `isTransient(error)` is true but `data` remains undefined. This skips `ErrorState` and continuously displays the loading skeleton while polling retries indefinitely, leaving users unaware that loading has failed. Suppress transient errors only when cached result data exists; otherwise display an error or recovery message.