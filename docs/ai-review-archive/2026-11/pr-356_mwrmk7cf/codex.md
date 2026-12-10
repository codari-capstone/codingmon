The mobile return flow can reuse withdrawn consent and expose billing keys in access logs. Payment recovery can also loop on an invalid key or show stale subscription status, and checkout advertises cancellation and benefits that are not yet available.

Full review comments:

- [P1] Invalidate saved consent when backing out of card registration — web/src/features/checkout/CheckoutPage.tsx:89-91
  Returning from PortOne via Back unlocks the form but leaves the original, fully agreed draft in `sessionStorage`. If the user unchecks automatic renewal or changes the cycle, then goes Forward and completes the original registration, the callback submits the old cycle with `agreed: true`. Clear the abandoned draft when restoring the editable form, and only resume a callback that matches the current registration attempt.

- [P1] Keep billing keys out of callback access logs — web/src/features/checkout/portone.ts:30-30
  On mobile, the browser requests this return URL with `billingKey` in the query string. The shipped nginx configuration uses the image’s default access logging, so the full request is logged before `CheckoutPage` can replace the URL. Same-origin asset and API requests can also carry it in the referrer. Redact callback query strings from access logs and send a restrictive referrer policy on the callback response.

- [P2] Provide a working cancellation path before enabling checkout — web/src/features/checkout/CheckoutPage.tsx:252-253
  Checkout tells users they can stop automatic renewal in My Page → Subscription, but `MySubscriptionPage.viewOf()` gives an `ACTIVE` subscriber no cancellation action. With the payment API configured, a user can start a recurring test subscription but cannot stop its renewal through the advertised flow. Gate signup until cancellation is available, or provide a working cancellation path alongside it.

- [P2] Recheck subscription status before retrying an invalid billing key — web/src/features/checkout/CheckoutPage.tsx:132-136
  A pending payment can settle as failed between attempts, in which case the server deletes its billing key. Retry then gets `BILLING_KEY_INVALID`, but this branch returns to “checking” and every subsequent retry sends the same invalid key. Use a fresh subscription response to distinguish a still-pending payment from a settled failure, and offer card registration again when the account is free with no pending payment.

- [P2] Wait for the status refresh before retrying a failed payment — web/src/features/checkout/CheckoutPage.tsx:123-123
  After an unknown payment ends in a 402, the cache can still have `paymentPending: true`. Invalidation starts a GET but does not clear that value. If the user clicks Retry before the GET finishes, the result card disappears and the checkout guard redirects to My Subscription instead of reopening card registration. Wait for the refreshed status before applying that guard or enabling the retry.

- [P2] Cancel older subscription reads before caching payment success — web/src/features/checkout/CheckoutPage.tsx:115-116
  On a mobile return, the initial subscription GET and the resumed payment POST run concurrently. A GET that read `FREE` before the charge can finish after the 201 and overwrite the `PRO` value written here. A user opening My Subscription while that GET is outstanding can therefore see a free plan immediately after the success screen. Cancel outstanding subscription queries before writing the confirmed response.

- [P2] Show pending renewal dates as provisional — web/src/features/subscription/MySubscriptionPage.tsx:54-55
  The API also sets `paymentPending` for renewals on `ACTIVE` and `CANCEL_SCHEDULED` subscriptions. In those cases `currentPeriodEnd` is the end date *if the renewal succeeds*. Checking only `FREE` here makes the page promise Pro access through that date even when a failed renewal would end access immediately, and omits the refresh action. Show the renewal as pending and qualify the projected date.

- [P2] Keep checkout unavailable when the subscription API is absent — web/src/features/pricing/PricingPage.tsx:210-212
  A failed lookup with no cached data is treated as an unsubscribed user. The Spring API on the comparison base has no `/api/users/me/subscription` handler, so deploying this web build before the payment API changes the disabled pricing button into a link that always lands on an error. Distinguish an unavailable endpoint from a confirmed free subscription and retain an unavailable or retry state.

- [P2] Describe only effective benefits on the payment confirmation — web/src/features/checkout/CheckoutResult.tsx:63-63
  The confirmation says the subscriber can now use 30 AI analyses per day, but `AiQuotaService` still uses the common configured limit and the mock returns 20 for regular users. The [feature spec](docs/feature-spec.md#L267) explicitly says the plan-specific limits are not enforced yet. Omit the immediate quota claim until enforcement ships, or show the effective quota returned by the API.