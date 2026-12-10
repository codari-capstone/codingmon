Pagination transitions lose keyboard focus, and oversized URL page numbers bypass validation and produce HTTP 400 errors instead of recovering. Basic parameter checks passed; the full frontend suite could not run because dependencies are absent.

Full review comments:

- [P2] Keep pagination mounted while loading another page — web/src/features/problems/ProblemListPage.tsx:113-114
  When navigating to an uncached page, `keepPreviousData` sets `isPlaceholderData`, making `pages` equal 1 and unmounting `ProblemPagination`. This removes the focused pagination button; when the response arrives, the controls reappear without restoring keyboard focus. Preserve the previous page count for rendering while continuing to exclude placeholder data from the out-of-range correction.

- [P2] Bound parsed page numbers to the API's integer range — web/src/features/problems/problemListParams.ts:75-77
  Opening `/problems?page=2147483649` passes this validation and sends API `page=2147483648`, but `ProblemController.list` accepts a Java `int`, so Spring returns 400. No successful response reaches the last-page correction, and retrying repeats the invalid request. Reject or normalize page values whose zero-based representation exceeds the server's integer range.