Delayed payment confirmation and stale transaction snapshots can apply the wrong allowance. The new accounting window also breaks existing client assumptions about upgrades and retries, leaving some valid requests disabled and some quota rejections invisible.

Full review comments:

- [P2] Start Pro quota accounting when the entitlement becomes active — api/src/main/java/com/codingmon/api/subscription/Subscriptions.java:83-83
  `PaymentResolver.applyPaid` sets `anchorAt` to the provider's payment time, which can precede local confirmation. If a first payment times out and is confirmed later by webhook, reviews requested in between are admitted as Free but retroactively counted as Pro. The user can therefore start Pro with fewer than 30 requests remaining. Use a local entitlement-activation timestamp or record the entitlement used for each claim; keep the payment anchor for billing.

- [P2] Reconcile pending-renewal entitlements with the published contract — api/src/main/java/com/codingmon/api/subscription/Subscriptions.java:82-82
  Passing `Optional.empty()` makes an expired `CANCEL_SCHEDULED` subscription Free even when a renewal is pending. In that state the subscription endpoint still reports Pro, while the AI endpoints can reject the same user's second hint or fourth request. The [current contract](contracts/openapi.yaml#L3706-L3708) explicitly says AI quota follows the pending-renewal decision. Use the same effective status, or land the contract change defining this exception before enabling it.

- [P2] Read the plan inside the independent claim transaction — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:86-89
  When `claimWithin` is called from an existing `REPEATABLE_READ` transaction, `proSince` reads the caller's snapshot, not the fresh snapshot used to commit the claim. An upgrade committed before `claimWithin` is invoked can therefore still produce a Free-limit 429, or a refunded user can retain the Pro limit. Move the lookup to the start of `transactions.execute`, before taking the locks, to preserve request-time semantics without inheriting the caller's snapshot.

- [P2] Account for the Pro cutoff when retrying abandoned reviews — api/src/main/java/com/codingmon/api/ai/AiReviewRepository.java:143-143
  An abandoned review created earlier today but before an upgrade no longer counts toward Pro usage. Retrying it moves `created_at` into the Pro window, so the API correctly returns 429 if that allowance is exhausted. However, `AiRequest.tsx:54–69` treats every same-day abandoned review as already counted: it leaves Retry enabled and suppresses that 429. Expose whether this review is counted in the current allowance, or have the client honor the rejection instead of silently offering Retry again.

- [P2] Invalidate cached AI quota after a successful upgrade — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:59-61
  Quota now changes at checkout, but `CheckoutPage.tsx:109–110` updates only the subscription cache. If a user exhausts Free quota, upgrades, and returns to a recently viewed submission while its queries are still fresh, `AiRequest` keeps the request button disabled with the cached zero balance. Nothing on that screen refetches merely because the cache later becomes stale. Invalidate the AI quota and affected analysis queries when the client learns that the plan changed.

- [P2] Test that Free users cannot reveal a second hint — api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:221-222
  This test now stops at level 1, and `AnalysisControllerTest` gives its user a Pro subscription. Removing the Free hint restriction would therefore leave both suites green. After revealing level 1, request level 2 as the Free user and assert `403 HINT_PLAN_REQUIRED`; a subsequent GET should still return only the first hint.

- [P3] Raise the benchmark quota for multi-run load sweeps — judge/bench/loadtest/README.md:48-48
  `loadtest.js` starts at account `lt001` on every run. Repeating the documented 2/10/30/50/100-user sweep within one UTC day gives the earliest accounts more than three AI requests, so later runs measure quota rejections instead of AI queue latency. Set `LLM_DAILY_LIMIT_FREE` to cover the number of runs during benchmarking, or use fresh accounts per run.