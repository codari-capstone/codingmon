The contract gives conflicting quota outcomes when payment confirmation overlaps a request or an abandoned result. The pricing and hint specifications also advertise access differences or actions that do not match the stated entitlements.

Full review comments:

- [P2] Base stale-result retry charges on the quota window — contracts/openapi.yaml:3685-3685
  A result created after payment but before confirmation was created while the user was still Free, yet line 3677 says it already counts toward Pro usage. If that result is abandoned and the user later retries it at the Pro limit on the same UTC day, this exception says to return 429 even though the retry adds no usage. Define the exception by whether the row is already counted in the current quota window, not by the user's plan when it was created.

- [P2] Distinguish quota enforcement from the returned quota snapshot — contracts/openapi.yaml:3678-3678
  If payment is confirmed between an analysis request and its response, this rule selects Free at request time, while `SubmissionAnalysis.quota` and `SubmissionCodeReview.quota` promise the remaining allowance at response time. Those can be different plans and limits. Specify which snapshot governs admission, which is returned on success, and that a 429 reports the snapshot used to reject the request.

- [P2] Show the same history access on both pricing cards — docs/feature-spec.md:268-268
  PRICE-04 gives both plans access to all learning history, but this sentence preserves the Free “recent 30 days” versus Pro “all time” comparison. `web/src/features/pricing/plans.ts` displays that distinction in both the cards and the comparison table, so a learner deciding whether to subscribe is told they need Pro to see older records. Specify full-history access for both plans or omit this row as a differentiator.

- [P3] Avoid offering to start Pro while payment is pending — docs/feature-spec.md:88-88
  A learner awaiting first-payment confirmation still has `AiQuota.plan = FREE`, so AI-04 tells them to “Start Pro” after revealing the first hint. PRICE-03 explicitly disables that action for the same learner and offers only “View my subscription.” Use a neutral pricing link or direct pending-payment users to their subscription status so the hint panel does not offer an action they cannot complete.