The new flows leave an authentication-error handling gap and lose keyboard focus after delayed withdrawal failures. Frontend tests could not be run because dependencies are not installed.

Full review comments:

- [P2] Handle authentication failures from the new submissions query — web/src/features/admin/AdminMemberDetailPage.tsx:81-83
  Once the submissions card moves past page 1, `MemberSubmissions` observes a different query from this new first-page observer. If the first-page request subsequently returns 401 while the other queries succeed, nothing clears the session: the page's authentication effect checks only `error` and `solved.error`. Include `submissions.error` in session-error handling so this failure also redirects through `RequireAuth`.

- [P2] Preserve focus when a withdrawal request fails — web/src/features/admin/MemberActions.tsx:148-151
  If DELETE takes longer than the dialog's closing animation, `AlertDialogAction` closes the dialog while its trigger is disabled by `act.isPending`. Radix cannot restore focus to that disabled button, so focus falls to the document body. When the request then fails, the page remains open without restoring the keyboard user's position. Keep the trigger focusable while preventing repeated activation, or keep the dialog open until the request finishes and explicitly restore focus on failure.