The new required field does not match the API shipped in this tree. The upsell can also promise an unavailable allowance or remain visible with AI requests disabled after a successful upgrade.

Full review comments:

- [P2] Keep plan optional until the API returns it — contracts/openapi.yaml:3654-3654
  The Spring `AiQuota` record still has only `limit`, `used`, `remaining`, and `resetsAt`, so every response from the API in this tree fails the new required-field contract. `AiRequest` tolerates the missing field, but clients generated from this schema are told it is always present. Keep `plan` optional during the supported rollout, or land the API producer before making it required.

- [P2] Discard the exhausted Free quota after a confirmed upgrade — web/src/features/checkout/CheckoutPage.tsx:115-115
  `invalidateQueries` marks the cached quota stale but retains its data. If a user returns to an unrequested submission after checkout, `AiRequest` still disables the button and displays the Free upsell while the quota refetch runs. If that refetch fails, both remain even though checkout confirmed Pro. Remove the inactive pre-payment quota on success, and test the return to the result page with the refetch delayed or failed rather than checking only `isInvalidated`.

- [P2] Refresh exhausted quota when returning from another checkout tab — web/src/features/ai/AiRequest.tsx:64-64
  If a user opens the pricing link in a new tab and upgrades there, checkout invalidates only that tab’s query client. The original result tab disables refetch-on-focus through `createQueryClient`, and its quota timer waits until the daily reset. Returning to that tab can therefore leave a paying user looking at the upsell with AI requests disabled for the rest of the day. Refetch exhausted quota on focus even within the stale-time window, or broadcast the plan change to other tabs.

- [P2] Advertise the effective Pro limit rather than a fixed 30 — web/src/features/ai/AiRequest.tsx:129-129
  `AI_DAILY.pro` is a frontend constant, not the limit enforced by the server. The new test explicitly covers a deployment where Pro is capped at 3; in that deployment an exhausted Free user is still told that upgrading buys 30 requests. Use a server-supplied Pro allowance for the numeric claim, or show a nonnumeric pricing link when the effective Pro allowance is unknown.