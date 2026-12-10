The new flows allow conflicting email-code requests, retain obsolete verification errors after resend, and lose the return destination on existing-account recovery. The frontend test suite could not be run because dependencies are not installed.

Full review comments:

- [P2] Serialize email-code sending and verification — web/src/features/auth/EmailCodeStep.tsx:159-163
  After the cooldown expires, resend remains enabled during verification, and the verification button likewise remains enabled during resend. These requests can therefore overlap even though `EmailCodeService.issue` invalidates the previous code: confirming a previously correct code can fail against the newly issued challenge and consume its attempt allowance. Disable both actions while either mutation is pending.

- [P2] Clear stale verification errors when a new code is issued — web/src/features/auth/EmailCodeStep.tsx:49-52
  If verification returns `CODE_EXPIRED` or `CODE_ATTEMPTS_EXCEEDED`, successfully requesting another code leaves `verify.isError` and its error unchanged. Both signup and password reset consequently keep telling the user to request another code despite having just issued one and disabled resend for 60 seconds. Reset the previous verification error and code state when a fresh challenge is issued.

- [P2] Preserve the destination on existing-account login links — web/src/features/auth/SignupPage.tsx:124-128
  When someone reaches signup from a protected page and receives `EMAIL_TAKEN`, this login link drops the saved `from` state. `LoginPage` then defaults to `/problems`, so successful login no longer returns them to the page they originally requested. Pass `state={{ from }}` through both this link and the corresponding link in the signup submission error.