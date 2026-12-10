The quota decision can use a stale subscription snapshot, and starting a subscription can erase an administrator's earlier usage from the daily count. The changed retry and hint behavior also conflicts with assumptions in the current client, while the adjusted tests do not exercise the entitlement transition.

Full review comments:

- [P2] Read the plan inside the independent claim transaction — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:86-89
  `proSince` runs before `transactions.execute`, so it uses the caller's transaction, if any. In the outer `REPEATABLE_READ` scenario already covered by `AiQuotaIntegrationTest`, a subscription upgrade committed after the outer snapshot but before `claimWithin` is invisible: a user who exhausted the free quota gets a 429 despite already being Pro. Read the plan as the first operation inside the `REQUIRES_NEW` callback, before either lock, to retain request-time entitlement without inheriting a stale snapshot.

- [P2] Surface quota rejections for pre-upgrade abandoned attempts — api/src/main/java/com/codingmon/api/ai/AiReviewRepository.java:143-143
  An abandoned analysis created today before an upgrade is now outside the Pro count. Retrying it consumes a slot and returns 429 if the Pro quota is exhausted. The current `AiRequest` component assumes every abandoned attempt from today is already counted: it leaves Retry enabled and suppresses `AI_DAILY_LIMIT_EXCEEDED`, so clicking repeatedly produces no explanation. Make the client honor the server's 429 for this attempt, or expose whether the attempt is already counted rather than inferring it from the UTC date.

- [P2] Preserve administrators' full daily usage count — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:59-61
  If an administrator uses AI and then starts a subscription later that day, `usedToday` excludes all the earlier reviews before `AiQuota.of` applies the admin override. The quota endpoint and admin member detail therefore show `used` dropping even though the administrator was already Pro and unlimited before checkout. Apply the subscription cutoff only to non-admin users; administrators should keep their UTC-day count regardless of billing state.

- [P2] Gate the hint restriction on the matching contract and client — api/src/main/java/com/codingmon/api/ai/AnalysisService.java:93-94
  Against this base, `contracts/openapi.yaml` does not declare `maxHintLevel`, `quota.plan`, or the new 403. The shipped `HintSteps` consequently still offers level 2 to every free user who has opened level 1, even though that action now always fails. Merge the companion contract first and coordinate the client rollout so it uses `maxHintLevel` to offer an upgrade instead of a nonfunctional action, following the [contract-first procedure](docs/collaboration.md#L131-L134).

- [P2] Exercise the free-to-Pro transition in the API tests — api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:221-223
  The free-user test now stops at level 1, while `AnalysisControllerTest` gives its user a Pro subscription at setup. Both suites would still pass if the free hint restriction were removed, and neither checks that buying Pro excludes earlier free usage. Add a transition case that verifies level 2 returns `HINT_PLAN_REQUIRED` without revealing it, then activates Pro and verifies both the full Pro allowance and a successful level-2 reveal.

- [P3] Raise the free quota for repeated load-test stages — judge/bench/loadtest/README.md:48-48
  The documented 2→10→30→50→100-user benchmark reuses accounts starting at `lt001` for each stage. If run in one UTC day, the first accounts exhaust three successful AI requests before the fourth stage; `loadtest.js` then records their 429s as `unexpected` and omits their AI latency samples. Set `LLM_DAILY_LIMIT_FREE` to cover all planned stages and reruns in the temporary benchmark configuration, or use fresh accounts per stage.