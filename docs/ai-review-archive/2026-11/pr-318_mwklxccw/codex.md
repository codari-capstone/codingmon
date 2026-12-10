The new page misses session-expiry handling for secondary requests and relies on focus revalidation that is disabled globally. Targeted tests could not run because Vitest is not installed.

Full review comments:

- [P2] Clear the session when submission requests return 401 — web/src/features/admin/MemberSubmissions.tsx:147-149
  If the administrator’s session expires after the member page loads, expanding a submission or changing submission pages can return 401 after token refresh fails. These queries only render `ErrorState`; the parent’s session-clearing effect watches only the member-detail request. Consequently, `['me']` remains authenticated, `RequireAuth` never redirects, and the 401 message offers no login action. Apply `forgetSessionIfUnauthorized` to the submission queries and the solved-problems query as well.

- [P2] Enable focus revalidation for the member detail query — web/src/features/admin/AdminMemberDetailPage.tsx:59-64
  If this page is opened before a suspension reaches 24 hours and the administrator returns to the tab later, the eligibility banner remains outdated. `now` is frozen at `dataUpdatedAt`, but `createQueryClient()` sets `refetchOnWindowFocus: false` and this query does not override it, so the documented refresh-on-return fallback never occurs. Enable focus revalidation or another refresh mechanism so the suspension state and today’s AI usage can update without reloading or remounting the page.