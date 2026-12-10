The contract leaves quota outcomes ambiguous across UTC midnight, including whether a retry should succeed at the limit. The feature spec also prescribes an unavailable upgrade action for pending payments and advertises a history restriction that PRICE-04 explicitly removes.

Full review comments:

- [P2] Bound delayed-payment usage to the current UTC day — docs/feature-spec.md:266-266
  If payment happens before UTC midnight and confirmation happens afterward, a learner can use three free analyses before midnight and two more afterward. PRICE-04 says usage between payment and confirmation is at most three and counts toward Pro. In this example, the interval contains five uses, but only two should count: the Pro balance at confirmation is 28, not 25. Define the counting window as starting at the later of payment time and the current UTC midnight in both PRICE-04 and `AiQuota`.

- [P2] Define the stale-retry exemption against the retry day — contracts/openapi.yaml:3685-3686
  An abandoned `PENDING` result created yesterday after the Pro subscription started is outside today's quota even though it does not predate the subscription. Retrying it updates `created_at` to today, so it consumes a slot and must return 429 if today's quota is full. The parenthetical only identifies pre-subscription results, and “same day” does not say it must be the day of the retry. State that a retry is exempt only if the row already contributes to `used` immediately before the retry.

- [P2] Avoid offering Start Pro while a payment is pending — docs/feature-spec.md:88-88
  A learner awaiting confirmation of a first payment, or of a canceled renewal past its confirmed period, can have `maxHintLevel: 1` without being able to start another subscription. AI-04 tells them to select “Start Pro,” but PRICE-03 offers only “View my subscription” when they reach pricing. Keep the hint locked, but direct these learners to their pending payment or subscription status rather than offering a purchase they cannot make.

- [P2] Make the pricing comparison match history access — docs/feature-spec.md:268-268
  PRICE-04 now makes full history available on both plans, but this paragraph retains “recent 30 days” for Free and “all time” for Pro. Those labels appear in the plan cards and comparison table in `web/src/features/pricing/plans.ts`, so a learner choosing a plan is told they need Pro to view older records. Specify full history for both plans or remove history from the list of differences.