The new page can suppress session-expiration handling when its parallel requests fail differently. Frontend tests could not be run because dependencies are not installed.

Review comment:

- [P2] Check both query errors for unauthorized responses — web/src/features/admin/AdminMemberDetailPage.tsx:83-83
  If the detail query fails with a non-401 error while the parallel solved-problems query returns 401, `error ?? solved.error` discards the unauthorized response. The cached session remains populated, so `RequireAuth` cannot redirect to login. If the initial detail load failed, `MemberSubmissions` is not mounted to catch another 401 either. Check both errors independently and cover simultaneous failures in a test.