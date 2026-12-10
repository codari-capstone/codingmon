The new authentication flows contain request-state races, stale verification feedback, an inaccurate cooldown after suspension, and a lost return destination. Tests could not run because Vitest is not installed in this checkout.

Full review comments:

- [P2] Preserve pending submissions during email re-verification — web/src/features/auth/SignupPage.tsx:119-122
  During a slow signup request, the email-change action remains usable. Completing another verification calls `submit.reset()`, which clears `isPending` without cancelling the original POST, enabling another submission while the first request can still navigate or modify state. `PasswordResetPage` has the same issue. Disable email changes during submission and avoid resetting pending mutations.

- [P2] Make code resending and verification mutually exclusive — web/src/features/auth/EmailCodeStep.tsx:159-163
  After the cooldown expires, users can resend while verification is pending because each button checks only its own mutation. The server invalidates the previous code when resending, making verification race against that invalidation. Conversely, successful verification calls `send.reset()` even if a resend remains in flight, allowing its later callback to reopen the code step after the email changes. Disable both actions while either request is pending.

- [P2] Clear previous verification errors when issuing a new code — web/src/features/auth/EmailCodeStep.tsx:49-52
  After `CODE_EXPIRED` or `CODE_ATTEMPTS_EXCEEDED`, following the instruction to resend leaves `verify.error` unchanged. The newly issued code therefore still appears expired or attempt-limited, with instructions to resend again while that button is disabled for 60 seconds. Clear the previous verification error, local code error, and obsolete input whenever a replacement code is issued, including the `MAIL_FAILED` case.

- [P2] Calculate the resend cooldown from elapsed time — web/src/features/auth/useResendCooldown.ts:39-42
  If the browser is suspended while the user opens their mail app or the device sleeps, interval callbacks stop running. On return, this counter still requires the remaining callbacks even when the server's one-minute restriction has already elapsed, unnecessarily blocking resends. Store an expiration timestamp and recompute the remaining duration on ticks and when the page resumes.

- [P2] Preserve the return destination in the recovery login links — web/src/features/auth/SignupPage.tsx:125-128
  If someone enters signup from a protected page and receives `EMAIL_TAKEN`, this login link discards the saved `from` destination. Logging in then sends them to `/problems` instead of their original page. The login link under the final signup error has the same omission; both should pass the destination already preserved by the successful-signup navigation.