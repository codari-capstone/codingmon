Validation-completion races can leave the form permanently locked or case results stale until reload. The mock also preserves verification after draft limit changes, unlike the backend.

Full review comments:

- [P2] Handle completion without an intermediate validation state — web/src/features/admin/SolutionsTab.tsx:214-215
  If validation finishes before the first post-202 solutions response, `wasValidating` remains false because it only tracks observed solution states. Meanwhile, the parallel detail request can have already read `VALIDATING`. The terminal solutions response then stops polling without triggering completion invalidation, leaving the parent form locked until reload. Track successful validation starts explicitly and reconcile completion even when no response contains `VALIDATING`.

- [P2] Fetch final case results after an in-flight initial request — web/src/features/admin/SolutionsTab.tsx:186-190
  When this tab opens during validation, the initial test-cases request can still be pending when solutions reach a terminal state. With no cached case data, React Query reuses that in-flight request during invalidation rather than issuing another request. Its pre-completion results subsequently become the cached data, and neither polling nor this transition effect runs again, leaving the result table incomplete. Ensure a fresh case request occurs after completion, even when the initial request is still pending.

- [P3] Clear mock validation when an existing draft's limits change — web/src/mocks/handlers.ts:689-690
  Clearing validation only in the new-version branch misses updates to an existing `DRAFT`. After successfully validating a draft, changing its time or memory limits takes the earlier return and preserves both `PASSED` solutions and case results. The real `AdminProblemRepository.update` clears validation for this operation, so mock development and tests incorrectly retain verification and satisfy `SOLUTIONS_VERIFIED`. Apply the same clearing behavior when an existing draft's limits change.