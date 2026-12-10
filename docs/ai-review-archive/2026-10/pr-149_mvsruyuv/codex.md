The new page can misrepresent an unfinished search as a completed empty result. Tests could not be run because dependencies are not installed in this checkout.

Review comment:

- [P2] Treat empty placeholder results as loading — web/src/features/admin/AdminProblemListPage.tsx:100-101
  After a search returns zero matches, entering a different, uncached keyword retains the previous empty response through `keepPreviousData`, while `isPending` remains false. This branch therefore reports that the new search has no matches before its request completes, with no loading indicator because `aria-busy` only wraps nonempty tables. Treat `isPlaceholderData && data.content.length === 0` as loading, as `ProblemListPage` already does, so slow searches do not display a false empty result.