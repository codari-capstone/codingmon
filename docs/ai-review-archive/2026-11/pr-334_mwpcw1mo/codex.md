The new contract contains concurrency and reconciliation defects that can produce duplicate payment attempts, delete an active billing key, lose cycle changes, and leave failed payments unresolved. These should be corrected before implementing the specified behavior.

Full review comments:

- [P2] Lock the checks and pending-payment reservation together — contracts/openapi.yaml:782-785
  For simultaneous checkout requests, both can pass steps 1–3 before either commits its `PENDING` record. Each then receives a different payment ID and charges independently; acquiring the user lock only when applying results cannot prevent those charges. Require the active/pending checks and payment reservation to be serialized under the user lock, while keeping provider calls outside it.

- [P2] Preserve the billing key when reconciling an identical retry — contracts/openapi.yaml:778-779
  If a client retries the same request after `PAYMENT_UNAVAILABLE` and the earlier payment is now successful, the submitted billing key equals the key retained for that subscription. Unconditionally deleting the request's supposedly unused key therefore deletes the active subscription's key, causing its next renewal to fail. Only delete a replacement key when it differs from the reconciled payment's key.

- [P2] Preserve cycle reversions during pending renewals — contracts/openapi.yaml:898-901
  When a monthly subscription already has a YEARLY renewal pending, requesting MONTHLY clears `nextCycle` because it matches the current cycle. However, the pending annual charge must still take effect, leaving the subscription YEARLY with no monthly change queued—contradicting the promise that edits during a pending renewal apply to the following renewal. Compare against the pending payment's cycle and preserve subsequent edits, or reject cycle changes until that payment resolves.

- [P2] Reconcile failed-payment webhooks — contracts/openapi.yaml:1697-1697
  If an initial charge and its follow-up lookup time out, a later `Transaction.Failed` webhook is acknowledged and ignored by this rule. Initial payments have no subscription renewal scheduler to reconcile them, so the record remains `PENDING` and its billing key is retained indefinitely unless the user retries or withdraws. Handle verified failed-payment notifications for pending records so the documented failure cleanup also occurs after a timeout.