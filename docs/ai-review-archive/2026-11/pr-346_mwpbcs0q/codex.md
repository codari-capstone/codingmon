Mock analysis/review responses overwrite the new unlimited admin quota with a capped allowance. This inconsistency was reproduced using the response builders; the full web test suite was not run because dependencies are absent.

Review comment:

- [P2] Propagate admin status to all mock quota responses — web/src/mocks/handlers.ts:1758-1759
  In `dev:mock`, `analysisView` and `reviewView` still call `mockQuota()` with the default `admin = false`. Requesting or fetching an analysis/review therefore returns a capped quota even for admins. The query hooks pass that payload to `adoptQuota`, overwriting the unlimited quota returned here; opening another submission before a quota refresh shows a finite allowance and disables requests after 20 uses. Pass the requesting user's admin status through analysis, review, and hint-response builders, and test that their quotas remain unlimited.