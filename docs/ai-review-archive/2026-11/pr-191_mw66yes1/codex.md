The panel can display another submission's analysis after cached navigation and remain stuck after terminal polling errors. Targeted tests could not run because Vitest is not installed in this checkout.

Full review comments:

- [P2] Keep analysis mutations bound to their original submission — web/src/features/result/SubmissionResultPage.tsx:261-263
  When navigating directly between cached submission results while an analysis POST is pending, React reuses this unkeyed panel. TanStack Query updates the pending mutation's options, so a request started for submission A can execute `onSuccess` with submission B's ID, storing A's analysis under B's cache key and displaying it beside B's code. Key the panel by submission ID or otherwise isolate the mutation's target and state.

- [P2] Show terminal polling errors even when cached data exists — web/src/features/ai/AnalysisPanel.tsx:107-110
  If an analysis is `PENDING` and a subsequent GET returns a non-retryable error such as 403, `analysisPollingInterval` stops polling, but React Query retains the previous data. This branch consequently hides the error and continues displaying “AI가 분석하고 있어요…” indefinitely with no available action. Use the same `isDeadEnd` decision for rendering that polling uses, while keeping the submission result visible.