The new flows contain request-state races and lose the original destination on signup recovery. Focused tests could not run because Vitest dependencies are not installed.

Full review comments:

- [P2] Preserve pending submission state during email re-verification — web/src/features/auth/SignupPage.tsx:119-123
  While a signup request is pending, “이메일 바꾸기” remains available. If the user verifies another email before that request finishes, this callback calls `submit.reset()`, clearing `isPending` without cancelling the original request. The submit button becomes enabled again, allowing competing POSTs while the original callback can still redirect or clear the new form state. `PasswordResetPage` has the same issue. Disable email changes during final submission and avoid resetting a pending mutation.

- [P2] Serialize code sending and verification — web/src/features/auth/EmailCodeStep.tsx:159-163
  After the cooldown expires, resend remains enabled during verification, and the verification button likewise remains enabled during sending. These requests can race: the backend invalidates the previous code on resend, and a successful verification calls `send.reset()` even when sending is still pending. The user can then change email before that outstanding send completes, whose late callback reopens the code field and starts a cooldown for the wrong address. Disable both actions while either mutation is pending.

- [P2] Preserve the return destination on signup recovery links — web/src/features/auth/SignupPage.tsx:125-128
  If someone arrives from a protected problem page, attempts signup with an existing email, and follows “로그인하러 가기”, this link drops the saved `from` state. `LoginPage` consequently defaults to `/problems` instead of returning to the original page after login. Pass `state={{ from }}` through both `EMAIL_TAKEN` recovery links, as the successful signup navigation already does.