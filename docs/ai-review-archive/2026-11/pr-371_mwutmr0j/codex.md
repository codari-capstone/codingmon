Quota claims and hint reveals can apply the wrong entitlement during billing transitions. The current web client also offers hints the server will reject and can keep a newly upgraded user blocked by cached free-tier quota.

Full review comments:

- [P2] Resolve the plan after acquiring the quota lock — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:79-81
  A claim can read `FREE`, wait behind a payment transaction that upgrades the user, and then return a 429 using the free limit after the upgrade commits. Conversely, several waiting claims can retain the pro limit across a downgrade, not just one as the comment suggests. Read the plan inside the claim transaction after `reviews.lockUser(userId)`; subscription changes already take that same user lock.

- [P2] Read subscription and renewal state from one snapshot — api/src/main/java/com/codingmon/api/subscription/Subscriptions.java:78-79
  `AnalysisService.revealHint` already has a `READ COMMITTED` transaction, so the default `REQUIRED` propagation makes `snapshot.execute` join it rather than establish `REPEATABLE READ`. If a pending renewal for an expired `CANCEL_SCHEDULED` subscription succeeds between `findSub` and `findPending`, this reads the old period end and no pending payment. The user is pro both before and after the renewal but gets `HINT_PLAN_REQUIRED`. Fetch the two inputs in one SQL statement so the lookup is consistent regardless of the caller's isolation level.

- [P2] Use maxHintLevel before offering the next hint — api/src/main/java/com/codingmon/api/ai/AnalysisView.java:11-11
  After a free user opens level 1, `HintSteps.tsx` still renders an enabled level-2 button because it compares `next` only with `HINT_STEPS.length`. Every click gets a 403, and the button remains enabled. Coordinate rollout with the contract and generated-client update, then use `maxHintLevel` to show the pro notice instead of the unavailable action while continuing to render previously opened hints. The [contract-change procedure](docs/collaboration.md#L131-L134) covers the generated types and mock responses.

- [P2] Refresh cached AI quota after a successful upgrade — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:58-59
  A free user with `remaining: 0` can complete checkout and return to an unanalysed submission while the cached quota is still fresh. `CheckoutPage` updates only `SUBSCRIPTION_KEY`, and `AiRequest` disables the request button using the old quota; becoming stale does not itself trigger a refetch on a mounted screen. Invalidate `AI_QUOTA_QUERY_KEY` when checkout confirms the upgrade so the user can use the paid allowance immediately.

- [P2] Test the entitlement boundary across plan changes — api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:221-222
  The free-user test now stops at level 1, and `AnalysisControllerTest` makes its user pro. Removing the free-tier rejection entirely would therefore leave both tests green, as would using the free daily limit for pro users. Add an integration case that verifies the free 403 leaves the hint unopened, an upgrade permits the higher quota and hint, and a downgrade preserves that opened hint without permitting the next one.

- [P3] Reuse the quota lookup during hint reveal — api/src/main/java/com/codingmon/api/ai/AnalysisService.java:92-92
  Every successful first-time reveal now calls `quota.status` here and again in `view`. That repeats both billing queries and the daily usage count while the review row is locked, even for level 1. Revealing a hint does not consume quota, so fetch it once and pass it to the response builder.

- [P3] Account for repeated runs in the load-test quota — judge/bench/loadtest/README.md:48-48
  The documented 2 → 10 → 30 → 50 → 100 user benchmark reuses accounts starting at `lt001` on every run. Within one UTC day, accounts that completed three AI requests get 429s in later runs; `loadtest.js` records those as `unexpected` and omits their AI timings. Use fresh accounts per run or set the temporary test limit high enough for the full series before measuring.