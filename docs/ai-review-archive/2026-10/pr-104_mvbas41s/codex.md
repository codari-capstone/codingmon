The new flows contain submission-state, resend-recovery, cooldown-lifecycle, and return-navigation bugs. The frontend test suite could not be run because dependencies are not installed.

Full review comments:

- [P2] Preserve pending submissions when email verification changes — web/src/features/auth/SignupPage.tsx:119-122
  If submission is slow, the user can still select “이메일 바꾸기” and verify another address before it finishes. This callback then calls `submit.reset()`, which clears `isPending` without cancelling the original request, enabling another submission while the first remains active. The same issue exists in `PasswordResetPage`. Disable email changes during submission or avoid resetting a pending mutation.

- [P2] Clear the previous verification failure after resending a code — web/src/features/auth/EmailCodeStep.tsx:49-52
  After `CODE_EXPIRED` or `CODE_ATTEMPTS_EXCEEDED`, successfully requesting another code leaves `verify.isError` unchanged. Both account flows therefore continue telling the user that the code is expired or unusable and must be requested again, even though a fresh code has just been issued. Clear the previous verification error and obsolete code input when replacement-code issuance succeeds.

- [P2] Measure the resend cooldown using elapsed time — web/src/features/auth/useResendCooldown.ts:39-42
  When the browser suspends timers—for example, while a mobile user switches to their mail app—missed interval ticks are not replayed. Returning after more than a minute can therefore leave almost the full cooldown displayed and keep resending disabled after the server restriction has expired. Store an expiration timestamp and derive the remaining duration from it rather than decrementing once per callback.

- [P2] Preserve the return destination on existing-account links — web/src/features/auth/SignupPage.tsx:125-128
  If someone reaches signup from a protected page and receives `EMAIL_TAKEN`, this login link drops the stored `from` destination. After login, `safeRedirect(undefined)` sends them to `/problems` instead of their original page. Both existing-account login links omit this state; forward `from` as the successful-signup navigation already does.

- [P2] Prevent cooldown timers from starting after unmount — web/src/features/auth/useResendCooldown.ts:30-35
  If the user leaves either account page while a send request is pending, React Query still executes its hook-level completion callback, which calls `start()`. The unmount cleanup has already run, so this creates an interval that cannot be stopped by the remaining-time effect and persists for the rest of the SPA session. Guard against starting after unmount or manage interval creation inside a mounted effect.