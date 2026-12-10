The patch can discard edits during saves and leave editing locked after validation finishes. It also hides or misrepresents validation results. Component tests could not run because Vitest dependencies are not installed.

Full review comments:

- [P1] Preserve edits made while a solution save is pending — web/src/features/admin/SolutionsTab.tsx:212-214
  If an administrator continues typing while the PUT or validation request is pending, the editors still accept changes, but this unconditional reset discards those newer edits when the request succeeds. Only the earlier snapshot was submitted, so the additional work is lost. Disable editing throughout the save/refetch cycle or clear only edits belonging to the submitted revision.

- [P2] Handle validation finishing before the first solutions response — web/src/features/admin/SolutionsTab.tsx:168-175
  Open a problem while its detail status is `VALIDATING`, wait for validation to finish, then open the solutions tab. The first solutions response is already terminal, so `wasValidating` never becomes true and the detail query is never refreshed. The parent retains `locked=true`, hiding save controls even though validation has finished. Reconcile terminal solution responses with the parent's validation state instead of requiring an observed transition.

- [P2] Surface failures when fetching case results — web/src/features/admin/SolutionsTab.tsx:236-239
  If the test-case request fails after retries while the solutions request succeeds, its error is never rendered. Results silently disappear through `cases.data ?? []`, or stale results remain after a failed refresh, with no retry control. Handle `cases.error` explicitly so administrators can distinguish unavailable results from an empty or successfully refreshed result set.

- [P2] Distinguish unexecuted cases from judge failures — web/src/features/admin/SolutionsTab.tsx:116-119
  The API returns a null case verdict both while execution is pending and when compilation failure prevents execution; it does not necessarily indicate `JUDGE_ERROR`. This mapping therefore labels pending cases and ordinary compile failures as `채점 불가`. Render an unexecuted/pending placeholder or consult the solution status rather than assigning an infrastructure-failure label to every null verdict.

- [P3] Generate mock results only for registered solution languages — web/src/mocks/handlers.ts:167-168
  In mock mode, validating a draft with only a Python solution still generates passing results for both languages because `passedCaseValidation` always populates Python and C++. The C++ panel consequently shows accepted cases alongside “no solution,” and the test-case tab reports 2/2 languages passed. Restrict generated results to `version.solutions` and leave absent languages without validation records.