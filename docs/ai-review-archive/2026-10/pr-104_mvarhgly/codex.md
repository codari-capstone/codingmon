The new authentication flows contain submission-state races, a cooldown lifecycle leak, and incorrect recovery behavior. The full test suite was not run because web dependencies are absent.

Full review comments:

- [P2] Preserve pending submissions during email reverification — web/src/features/auth/SignupPage.tsx:116-119
  If the final signup POST is slow, the email-change control remains enabled, allowing the user to reverify an address before submission completes. This callback then clears `submit.isPending` without cancelling the original POST, enabling another submission while the first callback can still navigate or reset the flow. Disable email changes during submission or guard against resetting a pending mutation. `PasswordResetPage` has the same issue.

- [P2] Prevent cooldown intervals from starting after unmount — web/src/features/auth/useResendCooldown.ts:37-42
  When someone requests a code and navigates away before the response arrives, the mutation's success callback can still call `start()` after this hook's cleanup has run. That creates an interval on an unmounted component: state updates are ignored, so neither the zero-count effect nor another unmount cleanup clears it. Guard against starting after unmount, or manage interval creation entirely through an effect.

- [P2] Clear obsolete verification errors when resending a code — web/src/features/auth/EmailCodeStep.tsx:49-52
  After `CODE_EXPIRED` or `CODE_ATTEMPTS_EXCEEDED`, successfully requesting a replacement leaves `verify.isError` and its old error untouched. Both signup and password reset therefore continue telling the user that the code is unusable and must be requested again, although a valid replacement was just issued. Reset the previous verification result and code-related input state when a replacement is issued, including the `MAIL_FAILED` path where issuance already occurred.

- [P2] Preserve the return destination in existing-account links — web/src/features/auth/SignupPage.tsx:121-125
  If someone arrives from a protected page, opens signup, and receives `EMAIL_TAKEN`, this login link discards the existing `from` state. `LoginPage` consequently falls back to `/problems` after login instead of returning to the original page. Pass `from` through both `EMAIL_TAKEN` recovery links, as the successful signup navigation already does, preserving the [COM-07 return behavior](docs/feature-spec.md#L26).