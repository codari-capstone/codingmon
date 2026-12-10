The default upgrade flow works, but stale responses and separate-window checkout can leave paying users locked out with a free-plan upsell. The prompt also promises an allowance that can differ from the server’s configured limit.

Full review comments:

- [P2] Prevent pre-checkout responses from restoring the free quota — web/src/features/checkout/CheckoutPage.tsx:115-115
  If a user returns to a failed submission before checkout finishes, its analysis or code-review GET can still be in flight when this reset runs. Both queries pass their response to `adoptQuota()`, which cancels the quota refetch and writes the response’s quota into the cache. A late pre-payment response can therefore disable retry and show the upgrade link to a user who just paid. Cancel and refetch those result queries at settlement, or ignore quota writes from requests started before the reset.

- [P2] Refresh exhausted quota when checkout finishes in another window — web/src/features/ai/AiRequest.tsx:61-61
  TanStack Query v5’s default focus manager listens for `visibilitychange`, not window `focus`. If the user opens pricing in a second window and keeps the result window visible, returning to it after payment produces no visibility change. The AI button stays disabled and the upsell remains until another refetch. Broadcast checkout settlement across windows or handle actual window focus for exhausted quotas; the test’s direct `focusManager.setFocused(true)` bypasses this browser behavior.

- [P2] Advertise the configured Pro quota in the upgrade prompt — web/src/features/ai/AiRequest.tsx:137-137
  On a deployment that overrides `LLM_DAILY_LIMIT_PRO`, `AI_DAILY.pro` still advertises 30. For example, with the Pro limit set to 10, an exhausted free user is told that upgrading buys 30 daily requests but receives only 10. Source the advertised allowance from the same deployment configuration as the enforced limit, or omit the number when it is unknown.

- [P3] Charge the test analysis to the account being upgraded — web/src/mocks/handlers.test.ts:1102-1103
  The analysis POST is anonymous, but the quota GET and subscription upgrade use account 1. The assertion passes only because the mock currently counts every account’s analyses together; a correctly user-scoped mock would report zero free uses before checkout. Pass `asCodari` to the POST as well so the test exercises one user’s quota across the upgrade.