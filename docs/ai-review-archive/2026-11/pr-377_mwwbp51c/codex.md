The plan gate handles ordinary free and Pro responses, but an out-of-order hint response can still lock a user out of paid hints after checkout. The refresh logic also introduces redundant quota requests and can drop keyboard focus when the lock clears.

Full review comments:

- [P2] Keep late hint responses from restoring the free plan — web/src/features/ai/analysisQuery.ts:183-187
  If checkout finishes while a free-tier hint POST is pending, the post-checkout analysis GET can finish **before** the POST response arrives. In that order, `wasFetching` is false: `setQueryData` replaces the confirmed Pro result with the older free result, and no refetch follows. The paid user sees the upgrade link instead of the next hint until another focus or mount. Track whether checkout or a newer cache update occurred since the mutation started, rather than whether a GET is still running when it finishes.

- [P3] Avoid restarting slow quota requests on every analysis poll — web/src/features/ai/analysisQuery.ts:101-104
  `adoptQuota` runs for every successful analysis and code-review poll, not just after checkout. If a quota GET is slower than the polling interval, each poll cancels it, installs a quota snapshot, and starts another GET that the next poll can cancel again. This adds repeated requests while the poll responses already supply the current quota. Restrict the extra refetch to a plan change or invalidation that happened after the source request began.

- [P3] Preserve keyboard focus when a paid hint unlocks — web/src/features/ai/HintSteps.tsx:101-106
  If a keyboard user opens the upgrade link in another tab, pays, and returns, the focus-triggered refetch removes the focused link and replaces it with the next-hint button. Focus falls back to the document body; the existing focus effect handles only the opposite transition. Move focus to the newly available button when focus was inside the lock notice being removed, without moving it when the user was elsewhere.