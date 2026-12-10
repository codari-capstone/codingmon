The mock happy path reaches a receipt, but the shipped API cannot serve checkout, and the UI offers recurring billing without the promised cancellation path. Mobile returns and retries also mishandle valid payment states, while the subscription card can display an incorrect renewal amount or coverage date.

Full review comments:

- [P1] Gate checkout when the subscription API is unavailable — web/src/features/pricing/PricingPage.tsx:214-217
  A failed subscription lookup with no cached data falls through to “프로 시작하기” just like a confirmed free plan. The API on this branch has no `/api/users/me/subscription` handler outside MSW, so deploying these images together gives every signed-in user a checkout link that leads to a 404 error screen. Keep the unavailable state for a missing endpoint, or gate the checkout rollout on deployment of the companion API.

- [P1] Provide the cancellation path promised at checkout — web/src/features/checkout/CheckoutPage.tsx:231-232
  Checkout asks users to authorize recurring billing on the explicit assurance that they can cancel from My Page. After a successful subscription, however, `MySubscriptionPage.viewOf()` provides no action for `ACTIVE`, so following those instructions cannot stop renewal. Implement cancellation before enabling recurring checkout, or keep registration gated until the management UI ships.

- [P2] Keep billing keys out of callback access logs — web/src/features/checkout/portone.ts:30-30
  On a successful mobile return, the browser requests `/checkout` with the billing key in the query string. The shipped nginx configuration inherits access logging of the full request, so the key is already in the container logs before React replaces the URL; same-origin asset requests can also carry that URL as their referrer. Redact callback query strings from access logs and serve the callback with a restrictive referrer policy.

- [P2] Bind a mobile return to its own checkout draft — web/src/features/checkout/CheckoutPage.tsx:73-77
  `resumeWith` pairs any successful billing return with the most recently saved consent in the tab. If a user abandons one registration, starts another with a different card or cycle, and then receives the earlier return, the old billing key is submitted with the newer draft’s cycle. Customer ownership validation cannot distinguish two cards belonging to the same user. Include a one-time attempt ID in both the draft and return URL, and require a match before submitting.

- [P2] Check subscription eligibility before resuming payment — web/src/features/checkout/CheckoutPage.tsx:130-133
  The mobile-return effect posts the billing key before the subscription GET completes. If another tab started a payment while the user was registering the card, this bypasses the `paymentPending` redirect. Under the POST contract it can reconcile the other payment and, if that payment failed, start a new charge rather than show the subscription status. Scrub the URL immediately, but wait for a fresh eligibility result before deciding whether to submit.

- [P2] Preserve an unknown payment outcome when retrying — web/src/features/checkout/CheckoutPage.tsx:144-146
  Retry assumes that the submitted billing key is still usable. If another tab already had a pending payment with a different key, the API contract queues this unused key for deletion when reconciliation returns 503 (`contracts/openapi.yaml:805`). Replaying it then returns `BILLING_KEY_INVALID`, and the UI reports payment failure even though the original payment may still succeed. Recheck subscription status on retry and retain the pending result rather than treating rejection of the retry key as the original payment’s outcome.

- [P2] Recover checkout when users go Back from card registration — web/src/features/checkout/CheckoutPage.tsx:176-180
  When a mobile user leaves for the provider and presses browser Back instead of completing its redirect, the browser can restore the checkout document from the back-forward cache. That restores `registering === true` without a billing-result URL or a new mount, leaving the pay button, cycle selector, and checkboxes disabled until a reload. Handle a restored `pageshow` for an abandoned registration and return the form to a retryable state.

- [P2] Use the scheduled cycle for the next charge amount — web/src/features/subscription/MySubscriptionPage.tsx:54-56
  For an active monthly subscriber with `nextCycle: 'YEARLY'`, this line says the next charge is 9,900 won, although the contract schedules 99,000 won. Keep `cycle` for the current plan name, but calculate and label the upcoming charge using `nextCycle ?? cycle`. This matters even while the page is read-only.

- [P2] Distinguish pending renewals from confirmed coverage — web/src/features/subscription/MySubscriptionPage.tsx:38-40
  The pending branch only handles free users. For `CANCEL_SCHEDULED` with a pending renewal, the contract defines `currentPeriodEnd` as the date coverage would reach *if* the renewal succeeds. The normal cancellation card instead promises Pro access through that date, even though a failed renewal can end access immediately. Show the renewal as pending and identify the date as conditional for paid plans as well.

- [P2] Let users recheck a pending payment from the status page — web/src/features/subscription/MySubscriptionPage.tsx:44-48
  If a webhook resolves the payment while this page is open, the “결제 결과를 확인하고 있어요” card stays unchanged. `staleTime: 0` does not trigger a fetch by itself, the app disables refetch on window focus, and the pending card has no refresh action. Offer a status-check button or refetch at a bounded interval while `paymentPending` is true so users need not reload the entire app.

- [P2] Match the success message to the entitlement actually granted — web/src/features/checkout/CheckoutResult.tsx:62-64
  The success screen promises 30 daily AI uses immediately, but `startMockSubscription()` only changes the subscription record. The mock AI endpoints still use `mockQuota()` with a fixed limit of 20 for non-admins, so a user who follows the success link sees a different allowance. The current API likewise uses a configured limit rather than the plan. Tie the granted quota to the subscription before making this claim, or report the effective entitlement instead.