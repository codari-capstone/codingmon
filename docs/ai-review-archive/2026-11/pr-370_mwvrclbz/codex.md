The contract gives conflicting quota guidance at UTC rollover and when a subscription changes during a request. The feature spec also advertises a history restriction that does not exist and offers an upgrade action to users whose payment is already pending.

Full review comments:

- [P2] Apply the UTC day boundary to retries after payment — contracts/openapi.yaml:3685-3686
  A result created between payment and confirmation is not necessarily counted in today’s Pro quota. For example, if payment and an abandoned analysis occurred before UTC midnight and the user retries after midnight, the original attempt is outside today’s window. The retry must consume one of today’s slots, or return 429 if none remain. Limit the no-additional-charge exception to attempts already counted since the later of UTC midnight and the subscription start.

- [P2] Show full history as included in both plans — docs/feature-spec.md:268-268
  PRICE-04 gives Free and Pro users the same history access, but this paragraph keeps “recent 30 days” versus “all time” on the pricing page. Users comparing plans are told they need to pay to see older records, and `TermsPage.tsx:144–145` explicitly directs them to `/pricing` for service limits. Specify the same history access in both plan cards and the comparison table rather than treating the displayed limit as advisory.

- [P2] Avoid offering Start Pro while payment is pending — docs/feature-spec.md:88-88
  A user awaiting first-payment confirmation can have `AiQuota.plan = FREE` and `maxHintLevel = 1` even though PRICE-03 and PAY-01 prevent them from starting another subscription. The same mismatch occurs for a cancelled renewal awaiting confirmation after the paid period ends. After hint 1, AI-04 would send either user to pricing with a “Start Pro” action they cannot complete. Keep the hint locked, but show payment status or link to MY-06 when `Subscription.paymentPending` is true.

- [P3] Distinguish request authorization from the returned quota — contracts/openapi.yaml:3678-3678
  If a subscription changes while an analysis request is in flight, this rule selects the plan at request arrival, but `SubmissionAnalysis.quota` and `SubmissionCodeReview.quota` promise the remaining allowance at response time. A Free-to-Pro confirmation between those points gives different limits and usage windows. Specify which snapshot authorizes the operation and require the returned `plan`, `limit`, `used`, and `remaining` to describe one consistent snapshot.