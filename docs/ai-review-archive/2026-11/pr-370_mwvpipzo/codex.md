The contract does not give clients enough information to handle exhausted-quota retries correctly, and it references a projected renewal date where the confirmed date matters. The feature and pricing specifications also make promises that differ from the access users receive.

Full review comments:

- [P2] Expose the quota window used to decide retry eligibility — contracts/openapi.yaml:3683-3683
  If a free analysis is abandoned today and the user later exhausts their Pro quota, retrying that analysis returns 429, while retrying an otherwise identical analysis abandoned after the upgrade is allowed. The response exposes neither the subscription start nor whether the result counts toward the current quota. `AiRequest.tsx` therefore enables retry for both and suppresses the 429 because it considers both retries exempt. Expose the effective counting-window start or a per-result retry eligibility flag so the client can distinguish them.

- [P2] Use the confirmed period end for pending-renewal quotas — contracts/openapi.yaml:3677-3678
  For a pending renewal, `Subscription.currentPeriodEnd` is explicitly the **projected** end date if payment succeeds (line 3752), not the end of the period already paid for. Using that field as the cutoff here would keep AI access at Pro for another month or year while confirmation is pending. Specify that the cutoff is the stored end of the last confirmed period, not the `currentPeriodEnd` returned by the subscription endpoint.

- [P2] Qualify the fresh Pro allowance when confirmation is delayed — docs/feature-spec.md:266-266
  PRICE-04 promises 30 calls on activation regardless of that day's free usage, but `AiQuota` counts calls made between payment and confirmation against Pro. For example, one successful free analysis in that interval leaves 29 calls when Pro first appears, not 30. State the payment-time cutoff in PRICE-04 so the feature spec and API contract give the same expected balance.

- [P2] Distinguish free AI access from eligibility to start Pro — contracts/openapi.yaml:3691-3691
  `AiQuota.plan` can be `FREE` while the user's first payment is pending or while a cancelled renewal is being confirmed. In both cases AI-04 would offer “Start Pro,” but `PricingPage` routes that user to their existing subscription instead of checkout (`belongsToSubscription` checks `plan === 'PRO' || paymentPending`). Keep `AiQuota.plan` for access decisions, but specify a payment-status or subscription-management action rather than an upgrade offer for these users.

- [P2] Show the same history retention for both plans on pricing — docs/feature-spec.md:268-268
  This changes full history from a restriction awaiting implementation to a feature available on both plans, but still instructs pricing to advertise “recent 30 days” for Free and “all time” for Pro. A user comparing plans is told they need to pay to see older records when upgrading does not change access. Specify identical retention in the plan cards and comparison table rather than retaining that distinction.