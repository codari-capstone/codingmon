The patch reopens the wrong language when retrying C++ judge failures and disrupts accessible completion announcements for compile errors. Frontend tests could not be run because dependencies are not installed.

Full review comments:

- [P2] Preserve the submission language in the resubmit link — web/src/features/result/nextActions.ts:32-33
  When a C++ submission ends in `JUDGE_ERROR`, this URL omits the language parameter. `SolvePage` consequently defaults to Python and loads its saved code or starter code instead of the submitted C++ code. Use `solvePath(result.problemId, result.language)`, as the existing retry and problem-title links do.

- [P2] Keep the live-region node mounted for compile errors — web/src/features/result/SubmissionResultPage.tsx:42-45
  When polling transitions from `COMPILING` to `COMPILE_ERROR` with a message, the root changes from `<p role="status">` to `<div role="status">`. React replaces the live-region node rather than updating its contents, so screen readers can miss the final verdict and leave users with the last progress announcement. Keep one persistent live-region wrapper across these branches and cover the transition in a test.