The new offer promises a quota increase that the current API does not provide. The subscription lookup can also show the offer from stale data or leave an expired session on the protected page, and the Pro test can pass before the lookup completes.

Full review comments:

- [P1] Gate the 30-use upgrade offer on plan-aware quota enforcement — web/src/features/ai/AiRequest.tsx:132-136
  A free user who exhausts the default 20 uses can follow this offer, upgrade to Pro, and still receive a 429 on the next request. `AiQuotaService.claimWithin` enforces the same `app.llm.daily-limit` for every non-admin user, regardless of subscription. Keep the offer hidden until the API enforces plan-specific limits, or ship that enforcement with the offer.

- [P2] Confirm the current subscription before showing the upgrade link — web/src/features/ai/AiRequest.tsx:68-69
  `subscriptionQuery()` shares its cache with the pricing page and refetches when enabled. If that cache contains `FREE` but the user has since upgraded in another tab, React Query returns the old value during the refetch and retains it if the refetch fails. The panel then advertises Pro to a Pro user, potentially for the rest of the visit. Show the offer only after the enabled lookup has settled successfully.

- [P2] Handle an expired session on the subscription lookup — web/src/features/ai/AiRequest.tsx:64-67
  If the subscription lookup returns a final 401 after the quota and submission have loaded, this hook discards the error. `RequireAuth` reads the cached `ME_QUERY_KEY`, so the protected result page stays visible as signed in until another request handles the expired session. Pass the query error to `forgetSessionIfUnauthorized`, as the pricing and checkout pages do; other lookup failures can still leave the result visible.

- [P2] Wait for the Pro response before asserting the offer is absent — web/src/features/ai/AnalysisPanel.test.tsx:215-219
  The quota message appears before the subscription lookup finishes. `waitFor` returns on its first successful assertion, so a slow response lets this test pass while the plan is still unknown—even if the component would show the link once `PRO` arrives. Wait for the Pro subscription query to settle and its result to render before checking that the message and link are absent.