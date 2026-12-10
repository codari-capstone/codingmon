The upsell uses the server-provided plan correctly, but navigation during or after checkout can leave paying users blocked by a cached Free quota. The mock also understates newly purchased quota, and the generated client schema does not match the merged contract.

Full review comments:

- [P2] Refresh active quota queries when checkout settles — web/src/features/checkout/CheckoutPage.tsx:115-115
  If the user navigates back to a submission while the payment request is still pending, `AiRequest` can be observing the quota when `onSettled` runs. `removeQueries` removes the cache entry but does not refetch it for the mounted observer, so the user can remain on a disabled AI button with a Free upsell after payment succeeds. Remove inactive entries, but reset and refetch an active quota query.

- [P2] Recheck an exhausted quota when the result panel remounts — web/src/features/ai/AiRequest.tsx:61-61
  The focus callback only runs while the quota has an observer. If a user follows the upsell to pricing, completes checkout in another tab, then goes back to the submission within the 30-second `staleTime`, focus occurred on the pricing page and the remounted panel reuses the fresh Free quota. Becoming stale does not itself trigger a fetch, so the button can stay disabled beyond those 30 seconds. Apply the exhausted-quota recheck on mount as well as on focus.

- [P2] Exclude pre-purchase usage from the mock Pro quota — web/src/mocks/handlers.ts:319-320
  In mock mode, a user who consumes all three Free requests and then subscribes gets `remaining: 27`: the limit changes to 30, but `used` still counts the whole UTC day. [The quota contract](contracts/openapi.yaml#L3675-L3676) says a new Pro subscription starts with 30 requests regardless of prior Free usage. Record the mock subscription start time and count only usage in the current subscription for Pro.

- [P2] Regenerate the client schema from the merged OpenAPI contract — web/src/api/schema.d.ts:2171-2173
  The new `AiQuota.plan` description says admins receive their subscription plan, but the merged contract and the updated mock both specify that admins always receive `PRO`. The checked-in types also omit the contract’s required `SubmissionAnalysis.maxHintLevel`, so running `npm run gen:api` produces a different schema and leaves typed analysis fixtures missing a required field. Regenerate from the merged contract and update the affected fixtures as prescribed by [the API collaboration rule](docs/collaboration.md#L134).