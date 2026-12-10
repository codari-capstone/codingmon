The payment integration can accept live billing keys, revoke valid subscriptions on provider authorization errors, and discard cleanup jobs without deleting the cards. Concurrent suspension, renewal, and refund handling can also leave the local subscription state inconsistent with the provider.

Full review comments:

- [P1] Reject live-channel billing keys in the demo checkout — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:97-100
  An issued key with the right customer ID passes this check regardless of its channel. If the configured store also has a live channel, checkout can therefore make a real charge despite promising that no money will move. PortOne exposes the issuing channels on [the billing-key response](https://portone-io.github.io/server-sdk/js/types/Payment.BillingKey.IssuedBillingKeyInfo.html) and distinguishes [TEST from LIVE](https://portone-io.github.io/server-sdk/js/types/Common.SelectedChannelType.html). Reject keys that are not unambiguously tied to the intended test channel before charging them.

- [P1] Classify charge failures by PortOne error type — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:125-130
  If the API credentials expire, a 401 or 403 reaches `new Declined(message)`. On renewal, that marks the subscription `PAYMENT_FAILED` and queues a valid card for deletion. Conversely, `BILLING_KEY_ALREADY_DELETED` matches `contains("ALREADY")`, so a definitively unusable card can leave a payment pending and repeatedly retried. Map [PortOne’s distinct payment errors](https://portone-io.github.io/server-sdk/js/classes/Payment.PayWithBillingKeyError.html) explicitly: only duplicate-payment errors should trigger the already-used path, and provider authorization or throttling failures should not invalidate the customer’s card.

- [P1] Preserve suspension when an in-flight payment activates a plan — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:145-147
  If an administrator suspends a member while their first payment is pending, `onSuspend` finds no active subscription to cancel. When the payment response or webhook arrives, `startSub` unconditionally creates an `ACTIVE` subscription, so the scheduler will charge a member who cannot sign in to cancel. Preserve the paid period without enabling renewal in this case, and check suspension under the same user lock before an already-authenticated start or resume can enable renewal.

- [P1] Retain billing-key deletion jobs on unconfirmed failures — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:162-165
  Every 4xx response is acknowledged as a successful deletion. A 401, 403, or 429 therefore makes `SubscriptionScheduler.deleteKeys` remove the only cleanup job even though the key is still usable at PortOne. This also affects withdrawn accounts, for which there may be no local record left to reconstruct the job. Acknowledge only success or an explicit key-not-found/already-deleted result; retain and surface other failures.

- [P2] Reconcile a lost charge response before returning 503 — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:108-108
  When a charge times out after PortOne has processed it, this branch immediately returns `UNKNOWN`, even if a webhook has already committed the result or a payment lookup would succeed. Checkout consequently reports an unknown outcome for a completed purchase and can leave the user waiting for the next scheduler run. The `startSubscription` contract requires a lookup in this case; check the committed result and query the same payment ID without resending before returning 503.

- [P2] Require a valid payment confirmation before granting Pro — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:114-117
  An empty response body or a JSON object without `payment.paidAt` becomes `Paid(Instant.now())`. If a proxy or misconfigured endpoint returns an empty success response, the server grants or extends Pro and records a payment time without any payment confirmation. Treat an incomplete success payload as an unknown outcome and reconcile it by payment ID instead of manufacturing a successful payment.

- [P2] Serialize billing-key reuse with deletion — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:70-72
  The queue check happens before the user lock. Two requests using the same card can both pass it; one can then queue the key for deletion while the other creates a pending payment. If the deletion worker checks for use before that insert and finishes deleting after the charge, the new subscription is active with a revoked card. Coordinate reservation of a key for payment with its queued or in-progress deletion state so these operations cannot both proceed.

- [P2] Lock the user before copying the withdrawal cleanup identity — api/src/main/java/com/codingmon/api/subscription/SubscriptionRepository.java:203-206
  `queueCustomerDeletion` reads `customer_id` without locking the user. A first subscription-page request can initialize and receive a customer ID between this read and the account deletion. Withdrawal then commits with no cleanup job for that ID, so a billing key registered by that checkout is never found. Take the user lock after deleting submissions but before reading the customer identity, preserving the existing submission-before-user lock order.

- [P2] Prevent unresolved payments from starving later reconciliation — api/src/main/java/com/codingmon/api/subscription/SubscriptionRepository.java:239-242
  Each scheduler run selects the oldest 50 pending payments by their immutable creation time. If those 50 remain in progress, newer payments are never queried, even when their provider results are available. A persistent lookup error on the first row also stops `requery()` before the rest of the batch. Order work by a next-attempt or last-attempt time and let other eligible rows proceed after an item-specific failure.

- [P2] Do not overwrite a newer refund after a late-payment lookup — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:183-186
  After the external recheck sees `PAID`, a cancellation webhook can commit before this second lock is acquired. A fresh `CANCELLED` row falls through to `notApplied`, which writes it back to `PAID` with `needsCancel=true`. The operator is then told to refund a payment already refunded. Make the update conditional on the same row state or revision that prompted the recheck, and re-evaluate if it changed.

- [P2] Honor the unapplied flag when a failure races with a webhook — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:220-222
  A `PAID` row is not necessarily an applied payment: a webhook can record `PAID` with `needsCancel=true` after a reconciliation mismatch. If a failure response arrives afterward, this branch reports `PAID_APPLIED`, so `SubscriptionService.start` can return 201 without having granted Pro. Use the same `needsCancel` distinction as `applyPaid` when returning the already-committed outcome.

- [P2] Read subscription status and pending payment from one snapshot — api/src/main/java/com/codingmon/api/subscription/Subscriptions.java:48-50
  These reads can straddle a renewal commit. For example, the first read can see an expired `CANCEL_SCHEDULED` row while its renewal is pending; the second can see no pending payment because the renewal just extended the period. `effective` then returns `NONE`, although the member was Pro both before and after the commit. Build the view from a single query or a consistent transaction snapshot.

- [P2] Keep provider I/O off the shared scheduling thread — api/src/main/java/com/codingmon/api/subscription/SubscriptionScheduler.java:52-54
  `run()` performs the renewal, lookup, and deletion batches synchronously on Spring’s default single scheduling thread. With the configured 20-second read timeout, 50 slow renewals alone can occupy it for over 16 minutes, delaying unrelated jobs such as `JudgeWorker.sweep`, which is supposed to recover grading work every five seconds. Use a dedicated billing scheduler or hand off to a bounded worker that prevents overlapping billing runs.

- [P2] Batch subscription reads for the admin member list — api/src/main/java/com/codingmon/api/user/AdminUserController.java:57-60
  `adminView` issues three separate queries per member: customer ID, subscription, and pending payment. A normal 20-member page therefore adds 60 sequential database round trips to the existing count and list queries. Fetch those fields for the page in the list query or in a fixed number of batched queries keyed by member ID.

- [P2] Keep billing keys out of transport-error logs — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:168-170
  On a network failure, Spring’s resource-access exception includes the request URI. Logging `e.toString()` here therefore writes the billing key from `/billing-keys/{key}` to application logs precisely when deletion has not been confirmed. Log the exception class and a safe job identifier instead of the URI-bearing exception message.

- [P3] Round the annual refund only after applying the deduction — api/src/main/java/com/codingmon/api/subscription/Subscriptions.java:100-101
  Integer division truncates the prorated amount before the 10% deduction, although the refund policy rounds the final refund down to the nearest 10 won. For a 99,000-won, 366-day period with three days remaining, the policy gives 730 won but this returns 720. Keep the calculation as one fraction until the final rounding step.

- [P3] Reject webhook timestamps outside Instant’s supported range — api/src/main/java/com/codingmon/api/subscription/PortOneWebhookController.java:97-98
  A timestamp can parse as a `long` but still be outside the range supported by `Instant.ofEpochSecond`. That conversion is outside the `try`, so an invalid timestamp produces a 500 instead of the documented 400 signature error. Validate the epoch seconds against the five-minute window before conversion, or handle the conversion failure as an invalid signature.