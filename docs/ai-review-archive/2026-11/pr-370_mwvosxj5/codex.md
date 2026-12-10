The contract gives conflicting answers about which plan controls AI access and which requests count after an upgrade. The pricing specification also retains a Free/Pro distinction that the feature explicitly does not enforce.

Full review comments:

- [P2] Distinguish the AI quota plan from the billing plan — contracts/openapi.yaml:3689-3689
  For a canceled subscription whose paid period has ended while renewal is unresolved, `AiQuota` explicitly says the AI plan is `FREE` while `Subscription.plan` remains `PRO` (lines 3676–3677). This field promises they are equal, and `Subscription.plan` likewise says it determines AI access. A client following those descriptions would show Pro access while hint requests return 403. Define `AiQuota.plan` as the plan used for AI limits and remove the equality claim from both field descriptions.

- [P2] Define the quota cutoff for a late payment confirmation — contracts/openapi.yaml:3674-3676
  If a first payment succeeds at noon but its webhook arrives at 12:10, an analysis requested at 12:05 uses the Free plan. `startSubscription` anchors the subscription to the payment time, not the confirmation time (lines 795–801), so counting from the subscription start includes that analysis and leaves 29 Pro requests. That conflicts with the promise of 30 regardless of Free usage. Specify whether Pro usage starts when access is granted or whether usage during the confirmation delay is charged retroactively.

- [P2] Limit the quota-free retry exception to counted attempts — contracts/openapi.yaml:3697-3697
  An abandoned `PENDING` analysis created today on Free is excluded from Pro `used` after an upgrade. Retrying it moves its `created_at` into the Pro counting window (`AiReviewRepository.claim`), so the retry consumes a Pro request. Lines 3680–3681 still promise that this retry never increases usage and works even at the limit. Qualify the exception to cover only attempts already counted in the current quota window, so clients know when a retry can return 429.

- [P2] Make the pricing comparison reflect actual history access — docs/feature-spec.md:268-268
  PRICE-04 gives both plans full history, but this text retains “recent 30 days” for Free and “full history” for Pro. Those are purchase-facing claims: `web/src/features/pricing/plans.ts` supplies both the comparison table and the Pro benefits shown at checkout. A learner can therefore upgrade for access they already have. Specify full history for both plans and remove it from the list of Pro-only benefits.