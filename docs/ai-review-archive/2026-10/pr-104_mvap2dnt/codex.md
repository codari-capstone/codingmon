The new flows contain verification-state races, broken duplicate-submit protection, lost return destinations, and a timer leak. Targeted tests could not run because Vitest is not installed in the checkout.

Full review comments:

- [P2] Bind verification success to the email used in the request — web/src/features/auth/EmailCodeStep.tsx:69-74
  If the email is edited while verification is pending, this handler still marks the currently displayed address as verified using the token issued for the previous address. Both parent pages then submit that token, so signup or password reset can affect account A while the UI displays verified address B. Pass the request email as mutation variables and reject stale responses, or prevent editing until verification settles.

- [P2] Avoid resetting a pending signup mutation — web/src/features/auth/SignupPage.tsx:49-52
  The nickname-check button remains enabled during signup. If the user rechecks the already-approved nickname while the signup POST is pending, this unconditional reset clears `submit.isPending` without cancelling that POST. Since `ready` remains true, the signup button becomes enabled again and permits duplicate requests, potentially showing `EMAIL_TAKEN` during an otherwise successful signup. Only reset settled errors, or prevent nickname checks from resetting an active submission.

- [P2] Preserve the login destination through signup and reset — web/src/features/auth/LoginPage.tsx:130-134
  When `RequireAuth` redirects someone from a protected page, following either link drops `location.state.from`. The completion handlers also return to login with only `notice`, so subsequent login goes to `/problems` rather than the originally requested page and query parameters. Carry the sanitized destination through these flows and include it alongside the completion notice.

- [P2] Prevent cooldown timers from starting after unmount — web/src/features/auth/useResendCooldown.ts:37-42
  If the user leaves while an email-code request is pending, its hook-level mutation callback can still invoke `start()` after `EmailCodeStep` unmounts. The cleanup has already run, and the effect that stops the interval at zero will never run again, leaving an interval firing every second indefinitely. Guard against starting after unmount or suppress the late callback.

- [P3] Reset email-specific state when the unverified address changes — web/src/features/auth/EmailCodeStep.tsx:126-128
  After sending a code to a syntactically valid but mistyped address, correcting the email only updates its text. The corrected address inherits the previous address's cooldown, blocking its first code request for up to a minute. `handleChangeEmail` resets this state only after verification, which this user cannot complete. Reset or reselect the address-specific cooldown and code state when the editable email changes.