The new flows contain request-state races, cooldown lifecycle defects, and an error-path redirect regression. The full test suite could not be run because web dependencies are not installed.

Full review comments:

- [P2] Preserve pending submissions during email re-verification — web/src/features/auth/PasswordResetPage.tsx:79-82
  If the reset POST is slow, the email step still allows changing and re-verifying the email. This callback then calls `submit.reset()`, which clears `isPending` without cancelling the original request, enabling another reset POST while the first is running. Competing responses can then discard the new token or navigate based on the earlier submission. Lock the email step during submission and avoid resetting pending mutations. The same issue exists in `SignupPage`.

- [P2] Serialize code resends and verification requests — web/src/features/auth/EmailCodeStep.tsx:159-163
  After the cooldown expires, resend remains enabled during verification; conversely, verification remains enabled during resend. Clicking both can race the requests: `EmailCodeService.issue()` invalidates the previous code, so a correct code submitted concurrently can fail and consume an attempt depending on request ordering. Disable both actions while either mutation is pending, or otherwise serialize them.

- [P2] Preserve the return destination on error-path login links — web/src/features/auth/SignupPage.tsx:124-128
  When someone arrives from a protected page, attempts signup with an existing email, and follows this login link, `from` is dropped. Login consequently redirects to `/problems` instead of the original destination. Pass `state={{ from }}` through both `EMAIL_TAKEN` login links, just as the successful-signup navigation preserves it.

- [P2] Measure resend cooldowns using elapsed time — web/src/features/auth/useResendCooldown.ts:39-42
  When a user switches to their email app or suspends the browser, interval callbacks can be paused or throttled. Subtracting one per callback leaves the resend button disabled after the actual 60-second restriction has elapsed. Store an expiration timestamp and calculate the remaining seconds from elapsed time, including when the page resumes.

- [P2] Prevent late send responses from starting orphaned timers — web/src/features/auth/EmailCodeStep.tsx:49-51
  If the user leaves the page while sending a code, this mutation-level callback still executes after unmount. Calling `start()` then creates an interval after `useResendCooldown` has already performed its cleanup. Because the component no longer renders, the effect that stops the timer at zero never runs, leaving the interval alive indefinitely. Guard late callbacks or manage timer creation and cleanup within a mounted effect.