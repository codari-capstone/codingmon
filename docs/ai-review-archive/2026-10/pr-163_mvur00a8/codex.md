The validation endpoint admits draft test sets that the shared grader cannot correctly classify on compilation failure. Backend tests could not be run because Java is unavailable.

Review comment:

- [P2] Handle sample-free drafts before queueing validation — api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:384-386
  For a draft containing only HIDDEN cases, this check admits validation even though `SubmissionOutcome.combine()` requires a SAMPLE to recognize compilation errors. A C++ reference containing a syntax error therefore produces `JUDGE_ERROR` with no compiler message instead of `FAILED`/`COMPILE_ERROR`; retrying cannot resolve it. Require a sample before enqueueing, or explicitly support sample-free admin validation. The existing [grading requirement](docs/judge-verdict-mapping.md#L73) explains this dependency.