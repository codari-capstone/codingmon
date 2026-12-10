The patch handles the normal free-to-Pro hint flow, but it disables existing stale-data refreshes for unlocked analyses. Overlapping checkout and hint requests can also restore an obsolete plan, and a prior quota rejection can block a valid retry after a plan change.

Full review comments:

- [P2] Preserve stale-on-mount refetches for unlocked analyses — web/src/features/ai/analysisQuery.ts:87-87
  `refetchWhileLocked` returns `false` for every unlocked result, including a cached `null`. Previously, revisiting a submission after the 30-second stale time fetched its analysis again. If another tab has since generated the analysis, the returning tab now shows the request button instead of the saved result; if the quota is exhausted, that button is disabled too. Keep `'always'` for locked results, but return `true` for other results on mount so stale or invalidated entries are refreshed.

- [P2] Prevent late hint responses from restoring the free plan — web/src/features/checkout/CheckoutPage.tsx:120-122
  `cancelQueries` cancels analysis GETs, not an in-flight hint POST. If a user returns to the result while checkout is pending and opens hint 1, its free-plan response can arrive after checkout settles. `useRevealHint.onSuccess` then cancels the post-checkout GET and writes `maxHintLevel: 1` and the old quota back to the cache. The newly subscribed user sees the upgrade prompt until another focus or remount. When a hint mutation spans a plan change, refetch the analysis instead of treating that response as the current entitlement.

- [P3] Scope an abandoned-result rejection to the plan that issued it — web/src/features/ai/AiRequest.tsx:69-72
  A 429 stays in the mutation state when the quota refetches. If Pro rejects a retry for an analysis abandoned earlier that day before subscription, then a same-day refund returns the account to Free, the Free quota counts that original attempt. The server therefore permits the retry even with zero remaining, but the old Pro `limitError` still disables the button. Compare the 429's quota plan with the current plan before using it to override `abandonedToday`.