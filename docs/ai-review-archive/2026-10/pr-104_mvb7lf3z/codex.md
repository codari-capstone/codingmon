The new authentication flows have concurrent-request races, a timer leak after unmount, and an error path that loses the return destination. The test suite could not be run because web dependencies are not installed.

Full review comments:

- [P2] Keep re-verification from resetting a pending submission — web/src/features/auth/SignupPage.tsx:119-122
  While a signup request is pending, the email-change controls remain usable. If the user verifies another email before that request finishes, this callback calls `submit.reset()`, clearing `isPending` without cancelling the original POST and enabling another submission. The original request can subsequently redirect or reset the newer flow. `PasswordResetPage` has the same issue. Lock email changes during final submission and avoid resetting a pending mutation.

- [P2] Serialize code resends and verification requests — web/src/features/auth/EmailCodeStep.tsx:197-201
  Once the cooldown expires, resend remains enabled during verification, and this verification button remains enabled during a resend. The server replaces the active code when resending, so overlapping requests can count the submitted code as an incorrect attempt against its replacement. If verification succeeds first, `send.reset()` also hides the still-running resend, whose callback can later modify cleared email state. Disable both actions while either mutation is pending.

- [P2] Prevent cooldown timers from starting after unmount — web/src/features/auth/useResendCooldown.ts:37-42
  If the user leaves the page while sending an email code, the hook-level mutation callback can still call `start()` after unmount cleanup has run. This creates an interval that is never cleared: the component cannot render again, so the effect that stops it at zero never executes. Guard against starting after unmount, or manage interval creation and cleanup through a mounted effect.

- [P2] Preserve the return destination on existing-account links — web/src/features/auth/SignupPage.tsx:124-128
  When someone reaches signup from a protected page and receives `EMAIL_TAKEN`, this login link discards the saved `from` destination. Login then defaults to `/problems` instead of returning to the requested page. The second login link in the submission-error message has the same omission. Pass the saved destination through both links, as the successful signup redirect already does.