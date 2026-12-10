The refresh flow retains a concurrent-request race, and its cookie contract conflicts with the generated browser client. Backend tests could not run because Java is unavailable.

Full review comments:

- [P2] Coordinate duplicate refreshes before retrying — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:69-72
  When two tabs refresh simultaneously, the winning transaction releases its user lock before `AuthController.withTokens()` sends `Set-Cookie`. The other tab can receive this 401 and complete the contract's single retry before that response arrives, sending the old cookie twice and being redirected to login despite a valid session. The grace period suppresses revocation but does not ensure cookie delivery. Coordinate refreshes across tabs or define a retryable grace response that waits for the replacement cookie.

- [P2] Model the refresh cookie as an authentication scheme — contracts/openapi.yaml:34-38
  Running `npm run gen:api` turns this required cookie parameter into a required `params.cookie.refresh_token` argument for the repository's `openapi-fetch` client. Browser code cannot read that value because the cookie is HttpOnly, even though the browser sends it automatically through the existing `credentials: 'same-origin'` configuration. Define an `apiKey` security scheme with `in: cookie` and apply it to this operation instead of requiring a caller-supplied parameter.