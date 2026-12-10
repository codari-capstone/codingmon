The checkout can start recurring subscriptions without the cancellation path it promises, and the mobile callback exposes billing keys to retained logs. Stale subscription data and unresolved payments can also lead the UI to offer another registration or report a result that has not been confirmed.

Full review comments:

- [P1] Make cancellation available before enabling recurring checkout — web/src/features/checkout/CheckoutPage.tsx:262-263
  Checkout tells users they can cancel at any time under My Page → Subscription, but `MySubscriptionPage.viewOf` supplies no action for `ACTIVE`. A user who completes checkout therefore starts an automatically renewing subscription without the promised in-app way to stop it. Wire up cancellation before enabling checkout, or gate activation until the cancellation UI ships. [MY-06](docs/feature-spec.md#L158)

- [P2] Keep mobile billing keys out of access logs — web/src/features/checkout/portone.ts:30-30
  On a successful mobile return, the browser requests `/checkout` with the billing key in the query string. The bundled nginx configuration uses the image’s default access log format, which records the full request; same-origin asset requests can also record the callback URL as their referrer. Replacing the URL after React mounts does not remove either copy from the container logs. Redact callback arguments from access logs and suppress the callback referrer before loading assets.

- [P2] Keep card registration disabled while eligibility is being checked — web/src/features/checkout/CheckoutPage.tsx:191-191
  When checkout mounts with cached subscription data, `isPending` is false even while a fresh GET is in flight. The redirect waits for that GET, but the pay button does not: on a slow connection a user can open card registration even when the cached subscription is already Pro or has a pending payment. Once registration starts, `paying` suppresses the redirect too. Keep the form visible if needed, but do not enable a new registration until the eligibility check finishes.

- [P2] Preserve an unknown payment outcome across pre-charge retry errors — web/src/features/checkout/CheckoutPage.tsx:174-175
  If the first POST returns `PAYMENT_UNAVAILABLE` and a retry returns `PAYMENT_PROVIDER_UNAVAILABLE`, only the retry is known not to have charged; the first payment can still settle. The UI switches to the provider-error card, removes the subscription-status link, and the next retry clears `resentAfterUnknown`. A subsequent `BILLING_KEY_INVALID` can then show a definitive failure without checking whether the customer is already Pro. Keep the original outcome unresolved until the subscription or payment result confirms it.

- [P2] Distinguish pending renewals from confirmed subscription periods — web/src/features/subscription/MySubscriptionPage.tsx:54-54
  The pending branch handles only `FREE`. For an `ACTIVE` or `CANCEL_SCHEDULED` subscription with `paymentPending: true`, the API returns the period end **if the renewal succeeds**. The ordinary card presents that date as confirmed; for an annual renewal it can promise another year of Pro even though a decline would end access immediately. Show a renewal-pending state with conditional dates and a way to refresh. [Subscription response contract](contracts/openapi.yaml#L3727-L3733)

- [P2] Recheck subscription state when returning to an open tab — web/src/features/subscription/subscriptionQuery.ts:36-36
  `staleTime: 0` does not trigger a fetch by itself, and `createQueryClient()` disables `refetchOnWindowFocus`. If a user completes checkout in one tab and returns to an already-open checkout in another, that tab continues offering card registration against its old `FREE` response. Enable focus revalidation for this query or notify other tabs when subscription state changes.

- [P2] Do not claim the Pro AI quota is active before enforcement ships — web/src/features/checkout/CheckoutResult.tsx:61-61
  The success screen tells a newly subscribed user they can now use AI analysis 30 times per day, but `AiQuotaService` still applies the same configured limit to ordinary users regardless of subscription. At the default limit the 21st request is rejected despite this confirmation. Keep the success message about the subscription itself, or show the effective quota returned by the API until plan-based limits ship. [Rollout specification](docs/feature-spec.md#L267)