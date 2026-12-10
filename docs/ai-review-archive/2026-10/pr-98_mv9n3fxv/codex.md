Session revalidation errors can preserve authenticated state unexpectedly, and manual logins lose the original list filters. Tests could not be run because web dependencies are not installed.

Full review comments:

- [P2] Handle failed session revalidation explicitly — web/src/features/auth/useAuth.ts:33-36
  After a successful session lookup, TanStack Query retains the cached `data` when a background refetch fails. A subsequent `/api/me` 500 therefore leaves `isAuthenticated` true, and `RequireAuth` and `RequireAdmin` continue accepting the cached user, contrary to the documented fail-closed behavior. Handle the query error state when deriving `user`, and test a failed refetch with an already-cached authenticated user.

- [P2] Preserve the source URL for manually initiated logins — web/src/features/auth/LoginPage.tsx:21-21
  When a visitor follows either login link from a filtered problem list, neither `AppHeader` nor `ProblemListPage` supplies `state.from`. This target consequently defaults to `/problems`, so successful login discards the visitor's search and filters instead of returning to the original view as COM-07 specifies. Pass the current pathname and search through those links, as `RequireAuth` already does for protected routes.