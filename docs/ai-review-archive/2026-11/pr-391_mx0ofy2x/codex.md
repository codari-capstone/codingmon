One new dashboard card always navigates to a 404, and the suspended-members filter can disagree with both the URL and the displayed list after navigation. The payment label and card sizing also fall short of the dashboard specification.

Full review comments:

- [P1] Point the unpublished-problems card to `/admin` — web/src/features/admin/AdminDashboardPage.tsx:188-188
  Clicking this card opens the not-found page instead of the problem list. `web/src/app/router.tsx:203–208` registers `AdminProblemListPage` as the index route at `/admin`; `/admin/problems` has no list route. Change the destination to `/admin` and cover the click with a routing test.

- [P2] Keep the member status tab in sync with the URL — web/src/features/admin/AdminMembersPage.tsx:72-75
  After entering through the suspended-members card, clicking the header’s Members link removes `?status=SUSPENDED` but leaves the list filtered to suspended users: React Router keeps the component mounted, so this initializer does not run again. Conversely, selecting All leaves `status=SUSPENDED` in the URL, so refreshing silently reapplies the filter. Update the search parameter on tab changes and derive the active tab from it, preserving `paymentNeedsCancel` and resetting pagination when status changes.

- [P3] Label the payment count as affected members — web/src/features/admin/AdminDashboardPage.tsx:115-117
  `paymentNeedsCancelCountQuery()` counts members, not payments: one member with three flagged payments contributes one. The new label names only payments and removes the previous “결제가 있는 회원” clarification. Use “취소·확인이 필요한 결제가 있는 회원” so the card identifies what the number measures, as specified in [ADM-12](docs/feature-spec.md#L128).

- [P3] Give both dashboard grid rows the same height — web/src/features/admin/AdminDashboardPage.tsx:151-151
  When the payment count is positive, its longer note wraps and makes the first row taller than the second. `h-full` stretches each card only within its own row, and `min-h-36` sets a floor rather than an equal height. Use equal-sized grid rows, such as `lg:auto-rows-fr`, so the two-column dashboard meets the [four equal-card requirement](docs/feature-spec.md#L128) without clipping the alert.