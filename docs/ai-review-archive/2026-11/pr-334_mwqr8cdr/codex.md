The payment contract permits duplicate test charges during retries and can enable renewal after an account is suspended. It also leaves gaps in billing-key cleanup, refund reconciliation, and the calculation of credited subscription time.

Full review comments:

- [P1] Make resubmitted PortOne charges idempotent per attempt — contracts/openapi.yaml:788-789
  If the resend reaches PortOne first and fails, step 3 permits a new payment ID while the original send is still in flight. The delayed send can then succeed on the old ID as well as the replacement on the new ID. Checking whether an ID is already *paid* does not close this window. Persist and reuse [PortOne’s `Idempotency-Key`](https://developers.portone.io/api/rest-v2) for all sends of one attempt, and do not issue a replacement while an earlier send can still execute.

- [P1] Prevent a pending first payment from renewing a suspended account — contracts/openapi.yaml:2748-2749
  If an administrator suspends a member while their first payment is `PENDING`, there is no `ACTIVE` subscription for this rule to cancel. A later success response, webhook, or scheduler lookup then starts an `ACTIVE` subscription for someone who cannot sign in to cancel it. Check suspension when settling the first payment under the user lock and grant any paid period without enabling renewal.

- [P2] Reserve the billing key atomically with the payment record — contracts/openapi.yaml:779-782
  A retry can pass the deletion-list check in step 1, then a failure webhook can queue that same key for deletion before the retry acquires the user lock in step 2. The retry can consequently start a subscription with a key the cleanup worker will delete, causing a later renewal to fail. Make reserving a key for a `PENDING` payment and marking it for deletion mutually exclusive under the same lock.

- [P2] Delete keys issued after the withdrawal cleanup scan — contracts/openapi.yaml:806-808
  A member can leave the PortOne card-registration window open, withdraw in another tab, and finish registration after the cleanup worker has read the last page. That key falls outside the completed scan, the account no longer exists, and the webhook ignores billing-key events, so nothing schedules its deletion. Retain a withdrawal marker that covers outstanding issuance sessions and reconcile keys issued after the initial sweep.

- [P2] Keep unresolved charges flagged after a partial refund — contracts/openapi.yaml:1720-1721
  For a `needsCancel` charge that granted no service, a partial refund leaves an amount outstanding. Treating `Transaction.PartialCancelled` as fully cancelled clears the dashboard flag, and the instruction to ignore subsequent cancellations prevents tracking the remainder. Keep the flag until PortOne confirms the full erroneous charge was reversed; this is distinct from a legitimate prorated refund that ends an annual subscription.

- [P2] Keep mobile callback billing keys out of access logs — docs/feature-spec.md:288-288
  On mobile, the request containing the billing key reaches nginx before checkout JavaScript can call `history.replaceState`. The nginx image used by `web/Dockerfile` retains its default access logging in `web/nginx.conf`, so the callback’s full request URI is logged; same-origin asset requests can also carry it as a referrer. Specify query and referrer redaction for the callback path, or return a short-lived exchange token rather than the reusable billing key.

- [P2] Include outage credits when calculating the next renewal — contracts/openapi.yaml:795-797
  The published [refund policy](web/src/features/legal/RefundPage.tsx#L105-L110) extends the paid period by three times the duration of a qualifying outage. A period end derived solely from the first payment plus whole paid months cannot represent even a 12-hour credit for a four-hour outage. Specify how credited time is persisted and included in `currentPeriodEnd` so the scheduler does not charge before the extended period ends.

- [P2] Paginate the admin payment history — contracts/openapi.yaml:4202-4205
  Embedding every payment attempt in `getAdminUser` makes even a basic member-detail lookup load, sort, and transfer the entire history. Failed attempts also accumulate, so the response is not bounded by the number of paid months; a scrollable card does not bound the query or payload. Fetch payments separately using the repository’s [page/size and total-count convention](docs/collaboration.md#L147), as the detail view already does for submissions.