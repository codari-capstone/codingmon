This specification-only patch contains two subscription-state gaps: expired subscriptions can block re-subscription, and pending-renewal rules depend on a billing cycle unavailable to clients.

Full review comments:

- [P2] Normalize expired subscriptions before rejecting checkout — contracts/openapi.yaml:779-780
  If a cancelled period has expired but the scheduler has not yet changed its status to `NONE`, this check still rejects re-subscription. The status-based `plan` also remains `PRO`, so checkout redirects to MY-06, while `/subscription/resume` explicitly returns 409 for this same state. The user therefore cannot restart their expired subscription until the scheduler catches up. Apply the expiry-and-no-pending-renewal check to subscription reads and starts as well, normalizing the subscription before calculating `plan` or rejecting checkout.

- [P2] Expose the effective cycle during a pending renewal — contracts/openapi.yaml:903-905
  When a MONTHLY subscription starts a YEARLY renewal that remains `PENDING`, the scheduler clears `nextCycle` but leaves the response's `cycle` as MONTHLY. This rule nevertheless compares requests against YEARLY, which is not exposed anywhere in `Subscription`. MY-06 consequently offers the wrong cycle-change button, and clients cannot reliably determine the value needed for consent-free change cancellation. Expose the pending/effective cycle, or provide an explicit cancellation operation, so clients can implement the documented controls while renewal is unresolved.