The new plan checks work against the updated mocks but not against the API on the requested base branch. Even with the companion API changes, cached entitlements can keep paid users locked out after checkout or leave expired subscribers with a hint button that repeatedly fails.

Full review comments:

- [P1] Land the plan-aware API contract before consuming it — web/src/api/schema.d.ts:2149-2149
  On `origin/develop`, neither `contracts/openapi.yaml` nor the Spring response records (`AnalysisView` and `AiQuota`) contain `maxHintLevel` or `plan`. Against that API, `revealed >= undefined` never locks a hint, the free-plan quota link never appears, and the server still allows all three hints. `npm run gen:api` also removes both fields and leaves the frontend unable to typecheck. Merge the companion contract and API changes first, then regenerate the types from the [canonical schema](docs/collaboration.md#L124).

- [P2] Refresh AI entitlements after a successful upgrade — web/src/features/ai/AiRequest.tsx:125-127
  A user who follows this link, upgrades, and returns to the result within the 30-second query freshness window can still see the upgrade offer and a disabled request button. `CheckoutPage` updates only `SUBSCRIPTION_KEY`; the cached `ai-quota` and completed `analysis` still say Free, and becoming stale does not itself trigger a refetch. Invalidate both AI queries after checkout so returning users can use the quota and hints they just bought.

- [P2] Refresh the hint limit when the server rejects a paid step — web/src/features/ai/HintSteps.tsx:49-49
  If a Pro subscription ends while a completed analysis is open, the cached `maxHintLevel` remains 3. Clicking the next paid step returns `403 HINT_PLAN_REQUIRED`, but `useRevealHint` only refetches the analysis on 409. The screen therefore keeps offering a button that fails on every click instead of showing the pricing link. Invalidate the analysis on this specific error code as well.

- [P2] Scope mock hint history and quota usage to the account — web/src/mocks/handlers.ts:2059-2062
  The entitlement check uses the requesting account’s plan, but `found.revealed` comes from a map keyed only by submission ID. In mock mode, if a Pro user opens all hints for fixture submission 23 and then a Free user signs in without reloading, the Free user gets all three hints as already opened. The global usage count can likewise show that user an exhausted-quota upsell before their first request. Key the mock AI records by account and submission so downgrade history is preserved for the same user, not inherited by the next one.

- [P2] Exercise the Free plan in the entitlement tests — web/src/features/ai/HintSteps.test.tsx:50-53
  This setup puts every hint test on Pro, and the quota-panel fixtures also use Pro. Removing the new hint lock or the exhausted-Free pricing link would leave the existing assertions green. Add Free cases that open level 1 and see the pricing link instead of level 2, and that exhaust the quota and see the link in `AiRequest`; keep the Pro setup for cases that need later steps.

- [P3] Describe the quota reset time rather than saying tomorrow — web/src/constants/errors.ts:34-34
  The quota resets at 00:00 UTC, or 09:00 in Korea. Someone seeing this fallback at 08:00 KST can try again in one hour, not tomorrow. Use `resetsAt` when available or state the fixed 09:00 KST reset.