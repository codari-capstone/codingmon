Mobile checkout exposes billing keys to access logs and can submit a payment without rechecking eligibility. The purchase flow also promises a cancellation control that is not available and can report a successful subscription as a failure after retry.

Full review comments:

- [P1] Keep billing keys out of access logs on mobile returns — web/src/features/checkout/portone.ts:30-30
  PortOne returns the billing key in the query string of this URL. The shipped nginx configuration does not redact request URLs or referrers, so the initial `/checkout` request records the key before React can remove it with `setParams`. Same-origin asset and session requests can also carry that URL as their referrer. Redact both fields at the serving proxy and set a restrictive referrer policy on the callback response; replacing browser history alone does not protect the key.

- [P1] Provide the cancellation path promised at checkout — web/src/features/checkout/CheckoutPage.tsx:264-265
  Checkout asks users to authorize recurring payments on the assurance that they can cancel from My Subscription. Once checkout is enabled, an `ACTIVE` subscriber who follows those instructions gets a read-only card: `MySubscriptionPage.viewOf` supplies no cancellation action. Wire up cancellation before enabling recurring enrollment, or keep enrollment gated until that control ships.

- [P2] Don't offer checkout when the subscription API is unavailable — web/src/features/pricing/PricingPage.tsx:210-217
  A failed subscription lookup with no cached data falls through to the same link as a confirmed free account. In particular, the API on the supplied base has no `/api/users/me/subscription` handler, so deploying this web change first sends every signed-in user from pricing to a checkout page that repeats the same failing GET. Keep the unavailable state distinct from `FREE` and show a disabled or retryable action until the endpoint is available.

- [P2] Check eligibility before starting payment on mobile return — web/src/features/checkout/CheckoutPage.tsx:160-163
  The mobile return effect posts the saved billing key before the subscription GET has resolved. If another tab started a payment while the user was registering the card, this bypasses the `paymentPending` redirect: the POST can reconcile the other attempt and, if it failed, start a new charge rather than taking the user to My Subscription. Strip the key from the URL immediately, but wait for a successful eligibility check before submitting it.

- [P2] Recognize a completed subscription after a rejected retry — web/src/features/checkout/CheckoutPage.tsx:143-147
  After an unknown result, the server can discard this tab's unused key while another tab's payment is pending. If that payment succeeds before retry, the key is rejected and the fresh GET returns `plan: PRO, paymentPending: false`. Reducing the response to `paymentPending` shows a failure and tells an already-subscribed user to register another card. Check `plan` as well and route active subscribers to their subscription.

- [P2] Clear abandoned checkout consent on a full-page Back navigation — web/src/features/checkout/CheckoutPage.tsx:91-94
  The cleanup only runs when Back restores the checkout document from bfcache. If the document was evicted, Back loads a fresh unchecked form but leaves the previously agreed draft in `sessionStorage`. Going Forward and completing the old card-registration flow then submits the old cycle and consent despite what the fresh form showed. Clear an abandoned draft on a fresh non-callback checkout entry as well.

- [P2] Distinguish pending renewals from confirmed subscription periods — web/src/features/subscription/MySubscriptionPage.tsx:54-55
  The pending-state branch only handles free accounts, but the contract also permits `paymentPending: true` for `ACTIVE` and `CANCEL_SCHEDULED` renewals. In that case `currentPeriodEnd` is the projected end **if the renewal succeeds**. A cancellation-scheduled user instead sees an unconditional promise of Pro through that date, with no pending notice or refresh action. Label the renewal as unconfirmed and qualify the date until the payment settles.

- [P2] Don't claim the Pro AI allowance is already active — web/src/features/checkout/CheckoutResult.tsx:62-64
  The success screen says the subscriber can now use 30 AI requests per day. The [feature spec](docs/feature-spec.md#L267) explicitly says all users still receive 20 until plan-based enforcement ships, and the mock quota endpoint also continues to return 20 after checkout. Keep the success message about subscription activation, or show the effective allowance instead of promising a benefit the user cannot use yet.