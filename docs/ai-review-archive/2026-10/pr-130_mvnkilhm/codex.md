The GitHub flow can return authenticated users to signup and loses the intended destination when the callback is refreshed. Helper behavior was verified directly; the full test suites could not run because dependencies are not installed.

Full review comments:

- [P2] Exclude the callback URL from login return targets — web/src/features/auth/GitHubCallbackPage.tsx:56-58
  If a user clicks the header’s Login link from the nickname screen, `AppHeader` sets `from` to `/login/github?result=signup`. `safeRedirect` rejects only `/login`, so completing login returns the authenticated user to the nickname signup screen instead of leaving authentication. Exclude `/login/github`, including its query variants, from post-login destinations.

- [P2] Preserve the return destination across callback reloads — web/src/features/auth/githubQuery.ts:62-64
  If a new GitHub user refreshes the nickname screen before submitting, the destination has already been deleted from sessionStorage and survives only in component state. Reloading therefore replaces it with `/problems`, even though the signup cookie remains valid, and completing signup/login loses the original destination. Persist it in history state or defer removal until the callback hands off to the next page.