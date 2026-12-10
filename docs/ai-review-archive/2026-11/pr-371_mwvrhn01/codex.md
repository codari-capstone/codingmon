The claim can use a stale entitlement from an outer transaction. The new quota window and hint cap also invalidate assumptions in the current client, leaving some paid requests disabled, rejected retries unexplained, and unavailable hints actionable.

Full review comments:

- [P2] Read the plan inside the claim's new transaction — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:86-90
  When `claimWithin` is called from an outer `REPEATABLE_READ` transaction, `proSince` reads the outer snapshot, but the usage count and claim use a fresh transaction. If a refund committed after that snapshot but before `claimWithin` was called, the claim can still use the Pro limit. Move the plan lookup to the start of `transactions.execute`, before either lock, to preserve the intended request-time policy without inheriting stale or uncommitted subscription state.

- [P2] Expose whether an abandoned result can be retried at quota — api/src/main/java/com/codingmon/api/ai/AiReviewRepository.java:143-145
  An abandoned analysis created today **before** a Pro upgrade is now outside the counted window, so retrying it costs a new use. `AiRequest.tsx` still compares `createdAt` only with UTC midnight: when Pro quota is exhausted, it enables Retry for that result and suppresses the server's 429. The user can repeatedly click with no explanation. Return the effective counting-window start or a per-result retry flag, and use it for both the button and the error message.

- [P2] Refresh cached AI quota after a successful upgrade — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:59-61
  Quota now changes at checkout, but `CheckoutPage` updates only `SUBSCRIPTION_KEY`. If a user exhausts the free quota, upgrades, and returns while the quota cache is still fresh, `AiRequest` keeps the request button disabled even though the server grants 30 Pro uses. Invalidate `AI_QUOTA_QUERY_KEY` when checkout confirms the upgrade, and refetch an exhausted quota when returning from a payment completed in another tab.

- [P2] Ship the hint gate with its contract and client handling — api/src/main/java/com/codingmon/api/ai/AnalysisService.java:93-94
  On the comparison base, `HintSteps.tsx` offers the next hint whenever fewer than three have been revealed. Every free user who opens level 1 is therefore offered a level-2 button that can only return 403. The checked-in OpenAPI contract and generated client types also omit `maxHintLevel`, `quota.plan`, and the new 403 response. Deploy the corresponding contract and consumer changes with this gate so the UI can explain the restriction before the user clicks.

- [P2] Test that a free user cannot reveal a paid hint — api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:221-222
  This test now stops at level 1, while `AnalysisControllerTest` makes its hint user Pro. Removing the new entitlement check entirely would therefore leave both suites green. After revealing level 1, request level 2 as the free user and assert `403 HINT_PLAN_REQUIRED`; then fetch the analysis and verify that level 2 was neither persisted nor returned.

- [P3] Cover the Pro quota window across plan changes — api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:55-55
  The quota integration tests still exercise only the free limit. They would pass if Pro claims used `freeLimit` or if `usedToday` ignored the subscription-start cutoff. Add a same-UTC-day case with reviews on both sides of `anchor_at`: verify the Pro count and claim boundary, then end the subscription and verify that free quota counts both sets of reviews again.

- [P3] Budget load-test quota across the entire benchmark sweep — judge/bench/loadtest/README.md:48-48
  `loadtest.js` starts each run with `lt001` and creates a new submission, so the documented 2/10/30/50/100-user sweep reuses the first accounts five times. With a free limit of three, their fourth and fifth same-day runs receive 429 instead of measuring AI latency. Set `LLM_DAILY_LIMIT_FREE` high enough for the planned sweep in the temporary benchmark environment, or use fresh accounts for each run.