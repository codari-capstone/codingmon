Concurrent report reopening can incorrectly prevent an otherwise valid problem deletion. Tests could not be run because Java is unavailable in the environment.

Review comment:

- [P2] Lock all reports before deleting their problem — api/src/main/java/com/codingmon/api/report/ReportRepository.java:126-127
  If an administrator reopens a `RESOLVED` or `REJECTED` report after this statement but before the problem is deleted, the update succeeds because this statement never locked that report and its `problem_id` remains non-null. The subsequent `ON DELETE SET NULL` violates the migration’s status CHECK, rolling back the deletion and returning `409 PROBLEM_IN_USE` even without user history. Lock all reports belonging to the problem before marking pending ones, or serialize report updates with the problem-deletion lock.