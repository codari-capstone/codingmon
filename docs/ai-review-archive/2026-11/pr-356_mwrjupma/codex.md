The mock happy path does not establish a working deployed checkout: the subscription destination is missing, the real API is unavailable, and the documented image build cannot receive the payment configuration. Payment reconciliation also has user-visible correctness issues, including reporting the wrong amount and offering a retry that does not retry.

Full review comments:

- [P1] Route subscription links to an implemented page — web/src/features/subscription/subscriptionQuery.ts:9-9
  `/me/subscription` has no entry in `web/src/app/router.tsx`, so “내 구독 보기” opens the not-found page. The same happens automatically for active subscribers, pending payments, and 409 responses. Register the destination before linking to it, and have the E2E test follow the link rather than only checking its `href`; the unit test currently supplies a route that the application does not have.

- [P1] Keep checkout unavailable when the subscription API is absent — web/src/features/pricing/PricingPage.tsx:201-208
  In a non-mock deployment of this tree, the Spring API has no handler for `GET /api/users/me/subscription`. Once that lookup fails, `data` is undefined and this branch offers “프로 시작하기” anyway. Clicking it reaches a checkout that repeats the same request and can only show an error. Keep the CTA unavailable until the endpoint is deployed, or distinguish an unavailable API from a confirmed free subscription.

- [P1] Pass the PortOne configuration into the web image build — web/src/features/checkout/portone.ts:19-22
  Vite embeds these values at build time, but `web/.dockerignore` excludes `.env` and `.env.*` except the example, and `web/Dockerfile` declares neither build argument. Following the documented Docker build therefore produces a bundle that always returns `NOT_CONFIGURED`, even if the operator sets both values in the deployment environment. Wire the two public values into the build that runs Vite.

- [P2] Show the billing cycle the server actually confirmed — web/src/features/checkout/CheckoutPage.tsx:96-98
  The success receipt uses the submitted cycle, not `started.cycle`. When the server reconciles an earlier pending payment, the contract explicitly says its 201 response uses that payment’s cycle and amount (`contracts/openapi.yaml:785–787`). A yearly request can therefore show a ₩99,000 receipt for a confirmed ₩9,900 monthly subscription. Derive both the label and the amount from the returned subscription.

- [P2] Check subscription eligibility before resuming a mobile payment — web/src/features/checkout/CheckoutPage.tsx:125-128
  The return effect sends the POST before the subscription lookup finishes. If another tab started a payment while the user was registering the card, the return page can receive `paymentPending: true` yet still submit a new start request. Under the API contract that request can reconcile the earlier attempt and, if it failed, start another charge. Scrub the URL immediately, but wait for a fresh eligibility check before submitting the saved request.

- [P2] Make Retry reconcile an unknown payment — web/src/features/checkout/CheckoutPage.tsx:136-139
  After `PAYMENT_UNAVAILABLE`, the error handler refetches the subscription. If it returns the expected `paymentPending: true`, clicking “다시 시도” only clears `outcome`; the eligibility guard immediately redirects to the subscription page without retrying anything. Give this action a retry path for the original attempt, distinct from entering checkout to start a new subscription. Test the click with a pending GET response rather than only asserting that the button exists.

- [P2] Avoid promising that a failed subscription was never charged — web/src/features/checkout/CheckoutResult.tsx:106-106
  This message says neither registration nor payment occurred, but the billing key was already issued before the POST. The contract also allows `402 PAYMENT_FAILED` when the provider reports a charge whose details do not match; that charge is flagged for cancellation (`contracts/openapi.yaml:812–815`). Report that the subscription did not start and show the failure reason, without asserting that no charge or registration exists.

- [P2] Keep mobile billing keys out of access logs — web/src/features/checkout/portone.ts:30-30
  The mobile callback delivers `billingKey` in a query string to the web server. Replacing the URL in React happens after nginx has received the full request URI; its default access log records that URI, and same-origin asset requests can also include it as the referrer. Redact query strings and callback referrers from the deployment logs and set an appropriate referrer policy on the callback response.

- [P2] Handle an unsaved draft before opening mobile card registration — web/src/features/checkout/CheckoutPage.tsx:166-168
  If `sessionStorage.setItem` fails, `saveDraft` silently returns and checkout still opens the provider. On mobile, the callback then discards the issued key because it cannot recover consent. Following the instruction to try again repeats registration with no way to finish. Detect the storage failure before redirecting and explain the limitation, or let the user explicitly reconfirm the cycle and consent for the returned key.

- [P2] Calculate the disclosed renewal date in Seoul time — web/src/features/subscription/subscriptionQuery.ts:52-56
  `addMonths` clamps the day in the browser’s local timezone, then `formatLongDate` displays the result in Seoul. For a UTC browser at `2027-01-30T16:00Z`, checkout shows March 1, while the server sees January 31 in Seoul and renews on February 28. Perform the month addition and month-end clamp in `Asia/Seoul`, not just the final formatting.

- [P2] Only advertise AI quota that checkout actually grants — web/src/features/checkout/CheckoutResult.tsx:62-62
  A regular user completing the mock checkout is told they now have 30 analyses per day, but `requestQuota` in `web/src/mocks/handlers.ts` still returns the fixed limit of 20 regardless of subscription. The current `AiQuota` contract likewise specifies a configurable limit, not 30 for Pro. Remove the unconditional entitlement claim until it is implemented, or make the quota source subscription-aware and refresh it after purchase.

- [P3] Clamp mock subscription periods at the end of the month — web/src/mocks/fixtures/subscriptions.ts:23-24
  `Date.setMonth` rolls excess days into the following month. Even in Seoul, a monthly mock purchase on January 31, 2027 therefore shows March 3 on the success screen after checkout disclosed February 28. Use the same Seoul month-end calculation for the mock period and the checkout disclosure.