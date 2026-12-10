The new flows mishandle in-flight mutations and email-specific state, and discard the saved post-login destination. Component tests could not run because Vitest is not installed.

Full review comments:

- [P2] Bind verification results to the submitted email — web/src/features/auth/EmailCodeStep.tsx:68-74
  If the user changes email A to B while verification is pending, the input remains editable and this callback unconditionally marks it verified. The UI then locks B while retaining a token for A, so completing signup or password reset affects a different address than the one displayed. Capture the submitted email and reject stale results, or prevent editing while verification is pending.

- [P2] Avoid resetting an in-flight signup mutation — web/src/features/auth/SignupPage.tsx:49-52
  The nickname-check button remains enabled during signup. If another availability check succeeds while signup is pending, `submit.reset()` clears `isPending` without cancelling the request, re-enabling the signup button and allowing a duplicate POST. This defeats the duplicate-submission protection and can produce an `EMAIL_TAKEN` error for a successful registration. Only reset completed error state, or disable nickname checks during submission.

- [P2] Preserve the return destination through signup and reset — web/src/features/auth/LoginPage.tsx:130-134
  When `RequireAuth` redirects someone from a protected problem, these links discard `location.state.from`. Both completion pages then return to login with only a notice, so successful login goes to `/problems` rather than the originally requested problem. Carry the sanitized return destination through these links and the completion navigations.

- [P2] Reset email-specific state when an unverified address changes — web/src/features/auth/EmailCodeStep.tsx:126-128
  After sending a code, correcting the email leaves the previous address's cooldown and code-entry state active. The corrected address cannot receive a code for up to 60 seconds even though the server limits sends per email. `handleChangeEmail()` resets this state, but its button is available only after verification—unreachable when the original address was mistyped. Reset or key this state by email when the editable input changes.