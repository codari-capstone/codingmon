The new flows can block valid-code recovery and permit overlapping final submissions, and interrupted requests can leak cooldown timers. The Vitest suite could not be run because web dependencies are not installed.

Full review comments:

- [P2] Allow existing-code verification after a throttled send — web/src/features/auth/EmailCodeStep.tsx:62-63
  If the user reloads after receiving their fifth daily code, requesting another code returns `TOO_MANY_REQUESTS` while the previous code remains valid. This branch leaves `codeOpen` false, so neither signup nor password reset allows entering that valid code; the user is blocked until the daily limit resets. Allow access to verification independently of a successful new send.

- [P2] Keep pending submissions locked during re-verification — web/src/features/auth/SignupPage.tsx:119-122
  While a final signup request is delayed, the email step still permits changing and verifying another address. This callback then calls `submit.reset()`, clearing `isPending` without cancelling the original request and enabling another final POST with racing completion callbacks. `PasswordResetPage` has the same issue. Prevent re-verification during submission or guard this reset as the nickname-check callback already does.

- [P2] Prevent cooldown timers from starting after unmount — web/src/features/auth/useResendCooldown.ts:37-40
  If the user leaves while a send request is pending, the unmount cleanup runs before the request settles. TanStack Query still executes the mutation-level callback, which calls `start()` and creates another interval. Since the component is unmounted, the remaining-time effect never runs again to stop it, leaving a permanent timer on each interrupted visit. Guard against post-unmount starts or create the interval inside an effect.

- [P3] Calculate cooldown remaining time from a deadline — web/src/features/auth/useResendCooldown.ts:40-42
  When a mobile browser is suspended while the user checks email, interval callbacks stop running. On returning, this counter resumes from its old value rather than accounting for elapsed time, keeping resend disabled for up to another minute after the server restriction has expired. Store a deadline and calculate the remaining duration on each tick.

- [P3] Preserve the destination in existing-account login links — web/src/features/auth/SignupPage.tsx:126-128
  For someone redirected from a protected problem page who selects signup and receives `EMAIL_TAKEN`, this login link discards `from`. Successful login then goes to `/problems` instead of the original problem. Pass the preserved destination through both existing-account login links, including the final-submission error link.