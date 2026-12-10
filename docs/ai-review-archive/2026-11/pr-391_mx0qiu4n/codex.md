The new counts and dashboard links match their intended destinations, but the members list can show a different filter than its URL indicates. The equal-card-size requirement is also unmet on narrow screens.

Full review comments:

- [P2] Keep the member status tab in sync with navigation — web/src/features/admin/AdminMembersPage.tsx:72-75
  Open the suspended-members card, then click the header’s Members link. The URL changes to `/admin/members`, but React Router keeps the page mounted, so this initializer does not run again and the list still shows only suspended members. Conversely, switching to All leaves `?status=SUSPENDED` in the URL, so refreshing reopens the wrong tab. Keep the selected status and URL in sync on tab changes and navigation, resetting pagination when the status changes.

- [P3] Keep dashboard cards equally tall on narrow screens — web/src/features/admin/AdminDashboardPage.tsx:152-152
  Below `lg`, rows use their content height. When a payment needs attention, its longer explanation wraps and makes that card taller than the others; `min-h-36` only sets a lower bound. [ADM-12](docs/feature-spec.md#L128) calls for four equal-size cards. Apply equal row sizing to the single-column layout as well, and check it at mobile width with a nonzero payment count.