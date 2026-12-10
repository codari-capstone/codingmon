The Free/Pro display condition handles the normal case, but payment can leave an open result page disabled, and the upgrade message can promise more uses than the server grants. The generated contract also does not represent the legacy response the frontend explicitly supports.

Full review comments:

- [P2] Advertise the effective Pro quota, not the pricing default — web/src/features/ai/AiRequest.tsx:137-137
  The new test in `AnalysisPanel.test.tsx` explicitly allows Pro to have a server limit of 3. In that configuration, an exhausted Free user still sees a payment link promising 30 uses per day, even though upgrading will not give them that allowance. Use the effective Pro limit from the server, or omit the numeric claim when that limit is unknown.

- [P2] Refetch active quota observers when checkout settles — web/src/features/checkout/CheckoutPage.tsx:115-115
  A user can navigate back to a submission while `startSubscription` is still pending. Its `onSettled` callback then runs with `AiRequest` mounted. `removeQueries` evicts the cache entry but does not ask that observer to fetch the paid quota, so the result page can keep its disabled Free button after payment succeeds. Remove inactive entries, but reset or refetch an active quota query.

- [P2] Notify open result tabs when payment completes — web/src/features/ai/AiRequest.tsx:60-61
  If the user returns to the exhausted result tab before checkout finishes in another tab, the focus refetch correctly returns `FREE`. When payment subsequently succeeds, only the checkout tab clears its cache; the visible result tab receives no further event and can stay disabled until the daily reset. Broadcast checkout settlement so other tabs can refresh their active quota rather than relying solely on the timing of focus.

- [P2] Represent missing plans in the rollout contract — contracts/openapi.yaml:3654-3654
  The schema marks `plan` as required while its description says a response without it must be supported. The current Java `AiQuota` record still emits exactly that response, so it fails schema validation and the generated TypeScript client incorrectly guarantees that `plan` exists. Keep the field optional during the mixed-version rollout and regenerate the client; it can become required once all supported servers send it.