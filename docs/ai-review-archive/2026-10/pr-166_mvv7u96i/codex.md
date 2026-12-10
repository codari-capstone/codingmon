Concurrent judge completion can produce internally inconsistent learning statistics. Otherwise, the calculations and response structure match the documented contract; runtime tests could not be run because Java and PostgreSQL are unavailable.

Review comment:

- [P2] Read the summary and concept statistics from one snapshot — api/src/main/java/com/codingmon/api/learning/LearningStatsRepository.java:37-39
  If `JudgeRepository.complete()` commits another solved problem between these two queries, the response can report `solvedProblemCount = 5` while its concept statistics already include six solved problems. `find()` has no transaction, so the queries observe independent database snapshots. Execute both reads in a read-only `REPEATABLE_READ` transaction, as the existing multi-query repository methods do, or combine them into one statement.