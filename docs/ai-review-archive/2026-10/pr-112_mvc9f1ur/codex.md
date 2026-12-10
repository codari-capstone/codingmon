Pagination can discard valid navigation based on stale cached data, and single-page gaps are incorrectly collapsed. Helper checks passed, but the full web suite could not run because dependencies are not installed.

Full review comments:

- [P2] Wait for revalidation before redirecting a cached page — web/src/features/problems/ProblemListPage.tsx:117-117
  If a previously out-of-range page becomes valid after new problems are published, this can still redirect it to an earlier page. TanStack Query returns stale cached data with `isPlaceholderData === false` while refetching, so the redirect runs before the updated response arrives. For example, cache an empty page 2 with 20 problems, then let page 1 refresh to 21 problems and click Next. Defer range correction until the current page's revalidation completes.

- [P3] Preserve single missing page numbers instead of collapsing them — web/src/features/problems/problemListParams.ts:149-151
  With four pages, `pageItems(1, 4)` returns `[1, 2, null, 4]`, replacing page 3 with a non-interactive ellipsis despite saving no space. This unnecessarily prevents a direct jump and contradicts the single-gap behavior described in the tests. The existing test uses `(2, 4)`, where no gap occurs. Insert the intervening number when the difference is exactly two and test an actual single-gap case.