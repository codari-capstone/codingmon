A concurrent GitHub login can bypass suspension, and the existing login screens do not recognize suspension responses. Runtime tests could not be run because Java is unavailable.

Full review comments:

- [P1] Reload user state under the lock before checking suspension — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:62-65
  If suspension commits between `GitHubLoginService.login()` calling `findById()` and `issue()` acquiring the lock, the locking query returns the already-managed `User` without refreshing its fields. Both checks therefore use pre-suspension state, allowing a new refresh token to be issued after suspension revoked the previous tokens. Since `refresh()` does not check suspension, it exchanges this token for a valid access token containing the updated token version, bypassing the suspension. Load fresh state under the lock, or lock the initial GitHub user lookup.

- [P2] Handle suspension responses in both login screens — api/src/main/java/com/codingmon/api/auth/GitHubLoginController.java:77-79
  For suspended accounts, the existing web consumers do not display the suspension message: `GitHubCallbackPage.tsx` treats `result=suspended` as a generic failure and asks the user to retry, while `loginSchema.ts` maps the new email-login 403 to a generic permission error. Update both consumers to recognize the new suspension outcomes so users are told their account is suspended rather than receiving misleading login errors.