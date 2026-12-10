The new suspension outcomes are not handled by the existing login UI, leaving suspended users with misleading errors. Backend tests could not be run because Java and PostgreSQL tooling are unavailable.

Review comment:

- [P2] Handle suspension outcomes in the existing login UI — api/src/main/java/com/codingmon/api/auth/GitHubLoginController.java:77-78
  When a suspended user signs in, neither existing login UI recognizes the new outcome. `GitHubCallbackPage.tsx:111-112` treats `result=suspended` as a generic failure and asks the user to retry; `loginSchema.ts:43-56` converts email login's `403 ACCOUNT_SUSPENDED` into a generic page-permission message. Update both consumers to display the account-suspended message so users understand why valid credentials cannot log them in.