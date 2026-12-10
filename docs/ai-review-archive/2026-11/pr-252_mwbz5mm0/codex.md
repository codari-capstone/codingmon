The new suspension outcomes are not integrated with the existing login UI, leaving the required suspension explanation unavailable in both login flows. Backend tests could not be run because the environment lacks Java.

Review comment:

- [P2] Handle the new suspension outcomes in the login UI — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:73-74
  When a suspended user logs in, neither existing frontend flow displays the suspension notice. `web/src/features/auth/loginSchema.ts::loginErrorMessage` maps `ACCOUNT_SUSPENDED` to generic 403 permission text, while `GitHubCallbackPage.tsx` treats the new `result=suspended` as an unknown result and tells the user to retry. Update both handlers alongside these backend changes so suspended users see “계정이 정지되었습니다” rather than misleading errors.