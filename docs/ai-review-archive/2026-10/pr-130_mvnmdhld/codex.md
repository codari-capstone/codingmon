The callback can restore cached authentication state after logout and loses the original destination when the signup page is reloaded. Both require lifecycle handling beyond the covered happy paths.

Full review comments:

- [P2] Ignore callback completion after the session has ended — web/src/features/auth/GitHubCallbackPage.tsx:72-74
  The header's independent `useAuth()` request can finish while `resumeGitHubSession()` is still fetching the user, allowing logout during that request. Although `useLogout()` clears the token and cache, this late success unconditionally restores `['me']` and navigates back to the signed-in UI. Check the session generation across the entire resume operation before adopting its result; the existing refresh guard only covers the refresh request.

- [P2] Keep the return destination across callback reloads — web/src/features/auth/GitHubCallbackPage.tsx:108-112
  If a first-time user reloads the nickname page before completing signup, the original destination is lost: `takeGitHubReturnPath()` already deleted the stored value, and the remaining ref does not survive reload. Signup still works with the valid certificate cookie, but subsequent login sends the user to `/problems` instead of their original page. Persist the consumed destination in history state or retain it until the callback flow finishes.