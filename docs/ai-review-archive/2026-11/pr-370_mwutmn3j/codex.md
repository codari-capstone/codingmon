The contract defines plan-based limits, but the referenced AI specification still gives a conflicting quota. The feature specification also misstates the history benefit and misses the hint-button state after a downgrade.

Full review comments:

- [P2] Show full learning history for both plans on the pricing page — docs/feature-spec.md:268-268
  PRICE-04 gives both plans full learning history, but this sentence retains “recent 30 days” for Free and “all time” for Pro. Those labels appear side by side in the pricing comparison (`web/src/features/pricing/plans.ts:111`), so a learner could upgrade solely to access records they can already see. Specify full history for both plans, or remove history from the list of differences.

- [P2] Reconcile the quota contract with the AI feature specification — contracts/openapi.yaml:3671-3672
  The `AiQuota` description points implementers to [AI_FEATURES.md §8](docs/AI_FEATURES.md#L149), which still specifies 20 requests per day for every non-admin user under `LLM_DAILY_LIMIT`. The two specifications now give opposite answers on whether to accept a Free user's fourth request. Update that section and the matching statement in `docs/database-schema.md:62`, or have both refer to PRICE-04 for the limits.

- [P2] Base the hint upgrade prompt on the next locked level — docs/feature-spec.md:88-88
  AI-04 says to replace the level-2 button, but a learner who opened level 2 on Pro and then downgraded has a level-3 button instead. Following this rule leaves an action that can only return `403 HINT_PLAN_REQUIRED`. Match `SubmissionAnalysis.maxHintLevel`: keep revealed hints visible and replace the next button when `maxHintLevel <= revealedHintLevel < 3`. This also avoids prompting Free-plan admins, whose effective cap is 3.