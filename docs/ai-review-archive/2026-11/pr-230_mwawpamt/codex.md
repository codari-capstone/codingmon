Concurrent report reopening can incorrectly block an otherwise valid problem deletion. Backend tests could not be run because Java and PostgreSQL are unavailable.

Review comment:

- [P2] Lock all report rows before marking pending reports deleted — api/src/main/java/com/codingmon/api/report/ReportRepository.java:126-129
  When a report is `RESOLVED` or `REJECTED`, this UPDATE leaves it unlocked. A concurrent admin PUT can reopen it after this statement but before `AdminProblemRepository.delete` deletes the problem; changing only the report status does not acquire the parent-row lock. The subsequent `ON DELETE SET NULL` then violates V5's problem/status CHECK, rolling back deletion and returning `409 PROBLEM_IN_USE` even when no blocking user records exist. Lock all reports belonging to the problem before conditionally marking pending ones, or otherwise serialize reopening with deletion.