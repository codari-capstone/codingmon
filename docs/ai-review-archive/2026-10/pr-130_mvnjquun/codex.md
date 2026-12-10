The callback can restore stale authentication state after logout and mishandles return destinations when users restart or reload the signup flow. These are actionable behavioral defects despite the covered happy paths.

Full review comments:

- [P2] Ignore session restoration that completes after logout — web/src/features/auth/GitHubCallbackPage.tsx:56-58
  If AppHeader's independent `/api/users/me` query completes before the callback's query, the header exposes logout while `resumeGitHubSession` is still pending. Logging out clears the token and query cache, but the delayed mutation still reaches this handler, restores `['me']`, and redirects to the protected destination. Capture and check the session generation before adopting the result, and ignore completion from a session that has ended.

- [P2] Exclude the callback route from post-login destinations — web/src/features/auth/GitHubCallbackPage.tsx:42-42
  Clicking the header's login link from the nickname screen puts `/login/github?result=signup` into `state.from`. `safeRedirect` rejects only `/login`, so restarting GitHub login preserves this callback URL as the destination. After registration and successful login, the authenticated user is consequently returned to nickname setup with an already-consumed signup certificate. Exclude the callback route from return destinations as well.

- [P2] Preserve the return destination across callback reloads — web/src/features/auth/githubQuery.ts:62-64
  When a first-time GitHub user refreshes the nickname page, the initial mount has already deleted the saved destination and retained it only in React state. The signup cookie remains valid, so registration can finish normally, but subsequent login now sends the user to `/problems` instead of the originally requested page. Persist the resolved destination in the callback's history state, or defer deleting it until the flow finishes.