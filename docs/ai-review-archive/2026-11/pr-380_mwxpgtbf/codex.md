The AI panel loader preserves the existing status announcement. The dashboard's new zero-count card, however, can present stale payment information as current and shifts visible report links on narrow screens when the count arrives.

Full review comments:

- [P2] Don't show an all-clear after the payment count fails to refresh — web/src/features/admin/AdminDashboardPage.tsx:149-149
  If the last successful count was `0` and a window-focus refetch fails, React Query retains `needsCancel.data === 0`. The dashboard then says there are no payments to process alongside a generic error, even though it could not verify that count. Gate the all-clear message on a successful query, or label the cached count as stale when `needsCancel.isRefetchError` is true.

- [P2] Reserve space for the payment card while its count loads — web/src/features/admin/AdminDashboardPage.tsx:110-110
  Below the `lg` breakpoint, the pending layout reserves only the report card's height. If recent reports load first, resolving the payment count to `0` now inserts a full second card and gap above the visible report links, moving them while an administrator may be selecting one. Since both successful count states now show a card, reserve its footprint with a placeholder while the count is pending.