The dashboard counts the intended members, but it tells operators to cancel payments whose outcome may still be unknown. Filter navigation can also mark unrelated members or hide real matches, and returning from the payment console does not refresh resolved cases.

Full review comments:

- [P1] Distinguish payments to verify from payments to cancel — web/src/features/admin/AdminDashboardPage.tsx:108-110
  `paymentNeedsCancel=true` also matches payments that have been `PENDING` for over an hour; it does not establish that money was taken ([API contract](contracts/openapi.yaml#L2614)). If such a payment is the only match, this card tells the operator to cancel a charge that may still complete normally. Use the specified “취소·확인이 필요한 결제” wording on the card, filter chip, and member badge, and direct the operator to verify the payment status before cancelling.

- [P2] Don't mark unfiltered placeholder rows as payment matches — web/src/features/admin/AdminMembersPage.tsx:79-82
  After clearing the payment filter, searching for a member, and pressing Back, the filtered query for that search may not be cached. `keepPreviousData` then supplies the unfiltered rows while this line gives every row the payment badge based on the new URL. The chip also reports the unfiltered count. Only reuse placeholder data when the previous query had the same `paymentNeedsCancel` value; otherwise show the loading state until the filtered response arrives.

- [P2] Reset pagination when history restores the payment filter — web/src/features/admin/AdminMembersPage.tsx:144-147
  The clear button resets `page`, but browser Back can restore `paymentNeedsCancel=true` without running that handler. For example, clear a one-member filtered list, go to page 2 of the full list, then press Back: the component requests page 2 of the one-member result and shows an empty page instead of the member. Reset the page whenever the URL filter changes, or store the page alongside the filter in the URL.

- [P2] Refresh payment flags after returning from PortOne — web/src/features/admin/adminUserQuery.ts:45-49
  The operator is directed to another tab to resolve the payment, and the cancellation webhook clears the flag on the server. `createQueryClient()` disables refetch on window focus, so returning to an open dashboard or filtered member list leaves the resolved case visible until another fetch is triggered. Refetch the payment count and filtered list on return from the console, or provide an explicit refresh action on those views.

- [P2] Handle a payment-count 401 independently of report errors — web/src/features/admin/AdminDashboardPage.tsx:37-38
  If a report request has already failed with a 500 when the new member-count request returns 401, `queries.find(...)` keeps returning the report error. `forgetSessionIfUnauthorized` never sees the 401, so the expired admin session stays cached instead of returning to login. Keep the first error for the banner, but check each query error independently for session expiry, as `AdminMemberDetailPage` does.

- [P3] Scope the payment empty state to the selected member tab — web/src/features/admin/AdminMembersPage.tsx:181-182
  If all flagged members are active, selecting the suspended tab shows a positive count in the payment chip alongside “취소가 필요한 결제가 있는 회원이 없어요.” Only the selected tab is empty: `counts.all` deliberately ignores the status filter. Use the global empty message only when `counts.all` is zero, and otherwise say that no members match the selected status.