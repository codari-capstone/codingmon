The patch introduces a lock-order deadlock with existing AI operations and can record streak badges on the wrong date across midnight. Runtime tests could not be run because Java and PostgreSQL tooling are unavailable.

Full review comments:

- [P2] Acquire the user lock before updating problem statistics — api/src/main/java/com/codingmon/api/judge/JudgeRepository.java:170-170
  When grading overlaps a hint reveal and a repeated analysis request for the same user's problem, this ordering permits a deadlock: grading holds `user_problem_stats` and waits for the user lock; `AiQuotaService.claimWithin` holds the user lock and waits for the analysis row; `AnalysisService.revealHint` holds the analysis row and waits for the statistics row. PostgreSQL must abort one transaction, causing an API failure or grading retry. Acquire the user lock before `stats.recordJudged`, retaining the submission-before-user lock order.

- [P2] Use the actual award time for badge unlock timestamps — api/src/main/resources/db/migration/V8__user_badges.sql:10-10
  If a submission transaction starts before KST midnight but acquires the user lock afterward, its `submitted_at` uses post-lock `clock_timestamp()` and advances the streak on the new day. This default instead records the transaction's start time, so the badge API reports the streak badge as earned on the previous day, before its qualifying submission. Use a post-lock timestamp such as `clock_timestamp()` or explicitly supply the qualifying event's timestamp.