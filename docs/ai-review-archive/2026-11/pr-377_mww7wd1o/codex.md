The normal Free and Pro hint flows are covered, but a paid user can still see a stale lock or a contradictory plan error after checkout. The failed-refetch test also checks the UI before the failure is known to have settled.

Full review comments:

- [P2] Suppress the old hint-plan error after an upgrade — web/src/features/ai/HintSteps.tsx:137-139
  If a reveal returns `HINT_PLAN_REQUIRED` and the user then upgrades in another tab, the focus refetch unlocks the next hint but does not clear the reveal mutation's error. Once `planLocked` becomes false, this condition displays the old “Pro required” alert beside the now-enabled button. Suppress the handled `HINT_PLAN_REQUIRED` error by code, while continuing to show unrelated reveal errors.

- [P2] Recheck cached hint locks when a result page remounts — web/src/features/ai/analysisQuery.ts:83-84
  The focus refetch only covers mounted analyses. If the user leaves a locked result, upgrades in another tab, and navigates back to the result within the query client's 30-second freshness window, no analysis GET runs on mount. Completed analyses do not poll, so the paying user still sees the upgrade link instead of the next hint even after those 30 seconds pass. Revalidate locked analyses on mount as well as on focus.

- [P2] Cancel in-flight analysis reads before checkout invalidation — web/src/features/checkout/CheckoutPage.tsx:117-119
  If the user returns to an uncached result while payment is pending, its first analysis GET can read the Free plan before payment and arrive after checkout settles. TanStack Query reuses an in-flight initial fetch when there is no cached data, so `invalidateQueries` does not guarantee a post-payment GET here. The late response can leave the hint locked and overwrite the refreshed quota through `adoptQuota`. Cancel outstanding analysis reads before invalidating them so active results fetch the new entitlement.

- [P3] Wait for the failed analysis refetch before asserting the lock — web/src/features/ai/HintSteps.test.tsx:279-283
  `gets` reaches 2 when the mock handler starts, not when React Query processes its 500 response. Since `lock()` can already resolve from the immediate cache update, this test can pass even if handling the failed refetch subsequently restores the button. Wait for the analysis query to settle in the error state before checking that the lock and previously revealed hint remain.