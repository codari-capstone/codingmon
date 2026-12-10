The dashboard still shifts on narrow screens when a positive payment count arrives, and the new refetch test does not reliably establish the cached-zero state it intends to cover.

Full review comments:

- [P2] Reserve the payment card’s height for the alert message — web/src/features/admin/AdminDashboardPage.tsx:87-93
  On a narrow dashboard, the pending card reserves space for the one-line empty message. If the count comes back positive, the longer payment instructions wrap to several lines and push the recent reports down just as the card appears. Reserve the same description height in both states, and verify that the recent-reports heading stays in place when a delayed positive count arrives.

- [P2] Wait for a confirmed zero before testing refetch failure — web/src/features/admin/AdminDashboardPage.test.tsx:141-141
  The empty-state sentence is already in the DOM while the initial request is pending, so `findByText` can resolve before a zero has been cached. If that request is still in flight, `refetchQueries` can reuse it rather than issue the intended second request. Wait for the card’s numeric `0` before installing the failing handler so the test specifically exercises a failed refetch with stale data.