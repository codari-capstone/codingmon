A pending search can undo filter reset, and anonymous mock requests incorrectly apply hidden status filters. Both paths were checked in isolation; the full test suite could not run because web dependencies are not installed.

Full review comments:

- [P2] Clear pending search input when resetting filters — web/src/features/problems/ProblemListPage.tsx:47-52
  From `/problems?difficulty=HARD`, type a search term and click “필터 초기화” before the 300 ms debounce fires. The destination keyword is still empty, so this effect does not clear the draft. The debounce then writes that draft into the reset URL, undoing the reset. Explicit reset handling should clear the draft and cancel pending writes even when `params.keyword` is unchanged.

- [P2] Ignore status filters for anonymous mock requests — web/src/mocks/handlers.ts:31-33
  In mock mode, opening `/problems?status=SOLVED` returns only problems 1 and 7, even though `useAuth` reports an anonymous visitor and `ProblemFilters` hides the status controls. This contradicts the anonymous shared-link behavior proposed in `contracts/problems-list-proposal.md` §⑤ and silently hides six problems. Model authentication in the mock and apply status filtering only to authenticated requests.