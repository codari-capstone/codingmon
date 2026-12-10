Action-dialog state can carry over to a different cached member, and unrelated query errors can mask the new background query's 401 response. Tests could not be run because web dependencies are not installed.

Full review comments:

- [P2] Key member action state by the member ID — web/src/features/admin/AdminMemberDetailPage.tsx:175-176
  When browser history navigation switches directly between cached member details, React reuses this unkeyed `MemberActions` instance. Its suspension draft and open-dialog state survive while the handlers switch to the new `user.id`. Between two eligible suspended members, this can leave a withdrawal confirmation opened for one member targeting another. Remount the actions on member changes, for example with `key={user.id}`.

- [P2] Check every query error for an unauthorized response — web/src/features/admin/AdminMemberDetailPage.tsx:92-94
  If the submissions card is on another page, a background page-1 request can return 401 while the detail or solved-problems query has an unrelated error. This null-coalescing chain passes only that earlier error to `forgetSessionIfUnauthorized`, silently ignoring the 401. Since this is then the only observer handling page 1, the expired session remains cached unless another request independently triggers logout. Check each error, or explicitly select any unauthorized response.