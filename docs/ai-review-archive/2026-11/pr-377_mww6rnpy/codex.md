The hint lock works for a fresh analysis, but it can keep paid hints locked after an upgrade or leave a denied hint actionable after a failed refresh. The downgrade transition also loses keyboard focus.

Full review comments:

- [P2] Refresh locked hints after a plan upgrade — web/src/features/ai/HintSteps.tsx:49-49
  If a free user opens hint 1, buys Pro in another tab, and returns, the result page still shows the pricing link instead of hint 2. Completed analyses do not poll, `createQueryClient` disables refetch on focus, and refreshing `ai-quota` does not update `analysis.maxHintLevel`. Revalidate locked analyses on focus and invalidate them when checkout settles so a newly subscribed user can open the next hint without reloading.

- [P2] Apply a confirmed hint denial before refetching — web/src/features/ai/analysisQuery.ts:169-171
  When the hint POST returns `HINT_PLAN_REQUIRED`, the mutation ends without waiting for the analysis GET, so the denied button becomes actionable again. If that GET fails with a transient error, `AnalysisPanel` keeps the cached Pro analysis and the button remains available instead of the pricing link. Apply the lock from the specific error code immediately, then let a successful refetch reconcile it.

- [P3] Preserve keyboard focus when a hint request becomes locked — web/src/features/ai/HintSteps.tsx:90-94
  When a keyboard user requests a hint after Pro has expired, the refreshed lock removes the focused reveal button. Unlike a successful reveal, this path does not move focus, and the replacement notice is not a live region. Move focus to the lock notice or its described pricing link after a user-initiated denial, without stealing focus when an already-locked analysis first renders.