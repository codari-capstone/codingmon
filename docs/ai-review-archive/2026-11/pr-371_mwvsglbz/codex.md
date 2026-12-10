Plan selection can use a stale transaction snapshot, and existing clients can remain locked out after an upgrade or silently suppress a valid quota denial. The new entitlement boundaries also lack integration tests that would catch regressions in enforcement.

Full review comments:

- [P2] Merge the plan-aware hint contract before enforcing the limit — api/src/main/java/com/codingmon/api/ai/AnalysisService.java:93-94
  After a free user opens hint 1, the current `HintSteps` still offers hint 2, which this endpoint now always rejects. On the reviewed base, `contracts/openapi.yaml` declares neither `HINT_PLAN_REQUIRED` nor `SubmissionAnalysis.maxHintLevel` or `AiQuota.plan`, so regenerating the client cannot fix the mismatch. Merge the companion contract first and coordinate rollout with the client that uses `maxHintLevel` to decide whether to offer the next hint, following the [contract-change sequence](docs/collaboration.md#L131-L134).

- [P2] Read the plan inside the independent claim transaction — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:86-90
  `proSince` runs before `transactions.execute`, so a caller in a `REPEATABLE_READ` transaction can supply an older subscription snapshot even when the plan change committed before `claimWithin` was called. For example, a refund committed after the outer snapshot leaves the inner claim enforcing the Pro limit against fresh usage. Move the lookup to the start of the `REQUIRES_NEW` callback, before either lock, to preserve request-time plan selection without inheriting the caller's snapshot. `AiQuotaIntegrationTest` already exercises this outer-transaction scenario for usage counts.

- [P2] Surface quota denials for abandoned pre-upgrade attempts — api/src/main/java/com/codingmon/api/ai/AiReviewRepository.java:143-144
  An abandoned attempt created today but before the subscription started is now outside the counted window. Retrying it after exhausting the Pro allowance therefore returns 429. `AiRequest.tsx` still treats every abandoned attempt created since UTC midnight as already counted: it keeps Retry enabled and suppresses that 429, so repeated clicks fail without an explanation. Have the client honor the server's denial for that attempt, or expose whether the attempt is in the current counting window.

- [P2] Refresh exhausted quota when a user upgrades — api/src/main/java/com/codingmon/api/ai/AiQuotaService.java:59-61
  A user who exhausts the free allowance and buys Pro in another tab can return to a result page whose AI button is still disabled. `AiRequest` reads the cached zero allowance, window-focus refetch is disabled, and its next scheduled quota check is at UTC midnight. The disabled button cannot issue a request that would correct the cache. Invalidate the quota on successful checkout and refetch an exhausted quota when the result tab regains focus.

- [P2] Assert the free-plan hint denial and downgrade behavior — api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:221-223
  The revised free-user test stops after opening hint 1, while `AnalysisControllerTest` now gives its user Pro. Removing the entitlement check entirely would therefore leave both suites green. Request hint 2 as the free user and assert `403 HINT_PLAN_REQUIRED` with no change to the revealed level; also cover a downgraded user reopening a previously revealed Pro hint without being allowed to open the next one.

- [P2] Test quota enforcement across a same-day plan change — api/src/test/java/com/codingmon/api/ai/AiQuotaIntegrationTest.java:55-55
  The quota integration suite still exercises only the free limit. Ignoring `anchor_at` or using the free limit for Pro claims could pass the existing tests. Add a PostgreSQL case with usage on both sides of a same-day subscription start: verify the reported Pro balance, that a claim succeeds after the free allowance was exhausted, and that downgrading counts the full day's usage again. Check both the quota endpoint and claim enforcement so they cannot silently disagree.

- [P3] Budget load-test quota for the full concurrency sweep — judge/bench/loadtest/README.md:48-48
  `loadtest.js` starts with `lt001` on every run, and the linked benchmark uses 2, 10, 30, 50, then 100 users. If those runs take place on one UTC day, the first accounts exhaust their three calls before the 50-user run, so the test measures quota rejections instead of AI queue latency. Set `LLM_DAILY_LIMIT_FREE` for the full sweep in the temporary configuration, or use fresh accounts for each run.