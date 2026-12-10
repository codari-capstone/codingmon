Accepted submissions now link to the existing `/problems` route, and retry actions retain their original destinations. The stale pending-state assertion weakens regression coverage but does not affect runtime behavior.

Review comment:

- [P3] Check that the next-problem link is absent during judging — web/src/features/result/SubmissionResultPage.test.tsx:232-232
  The pending-state test at line 287 still checks for a button named `/준비 중/`. It would now pass even if the `다음 문제` link appeared while a submission was `RUNNING`. Update that negative assertion to query the link by its new role and name so the test continues to catch premature navigation.