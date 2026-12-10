The normal dashboard-to-members flow works, but pending renewals can appear settled and resolved payment alerts can remain visible after reconciliation. URL-only navigation and simultaneous query failures also leave the dashboard or member list in the wrong state.

Full review comments:

- [P2] Mark projected renewal dates as unconfirmed — web/src/features/admin/AdminMembersPage.tsx:260-261
  For an `ACTIVE` or `CANCEL_SCHEDULED` subscription with `paymentPending: true`, `Subscriptions.readView` returns the period end that would apply **if the pending renewal succeeds**. The table shows that date without qualification, and the footer describes it as the next charge date or the end of Pro access. An admin investigating an unresolved annual renewal can therefore read an unconfirmed extra year as settled. Keep the date, but mark it as projected when the renewal is pending.

- [P2] Refresh payment alerts after returning from the provider console — web/src/features/admin/adminUserQuery.ts:45-48
  The card directs admins to PortOne, but both the count and filtered member list inherit `refetchOnWindowFocus: false` from `createQueryClient`. If a webhook clears `needsCancel` while the admin is in the console, returning to the open tab leaves the resolved alert or member badge visible; the 30-second stale time does not itself trigger a fetch. Refetch the count and filtered list when the tab regains focus so the admin can tell whether the payment still needs attention.

- [P2] Reset pagination on URL-driven payment filter changes — web/src/features/admin/AdminMembersPage.tsx:79-83
  Only the chip's clear handler resets `page`; the Members header link and browser Back can also change `paymentNeedsCancel` without remounting this component. For example, open a filtered list with one match, click Members in the header, go to page 2 of the full list, then press Back. The query requests page 2 of the filtered list and shows an empty page instead of the member. Reset or restore pagination whenever the URL filter changes, regardless of which control initiated navigation.

- [P2] Handle payment-count authorization errors independently — web/src/features/admin/AdminDashboardPage.tsx:37-38
  If a report query has already failed with a non-401 error and the new payment-count request returns 401, `find` keeps selecting the report error. `forgetSessionIfUnauthorized` never sees the 401, so the dashboard stays open with the expired session instead of redirecting to login. Keep the first error for display, but check each query error for session expiry, as `AdminMemberDetailPage` already does.