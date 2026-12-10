The new history link leads to an empty-history page when a problem has only judge-error submissions. Tests could not be run because Vitest is not installed in the checkout.

Review comment:

- [P2] Check history availability before linking from a judge error — web/src/features/result/SubmissionResultPage.tsx:240-242
  When a problem's submissions have only ended in `JUDGE_ERROR`, `isFinished` returns true, but the problem-history endpoint returns 404 until a submission receives a verdict (`contracts/openapi.yaml:483-485`). `ProblemSubmissionsPage` consequently displays “no history,” hiding even the finished submission. Show this link for `COMPLETED`, or confirm that history exists before showing it for `JUDGE_ERROR`.