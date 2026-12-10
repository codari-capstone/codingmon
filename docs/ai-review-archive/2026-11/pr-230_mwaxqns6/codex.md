Concurrent report reopening can incorrectly prevent problem deletion because closed reports are not locked during the status transition. Runtime tests could not be run because Java and PostgreSQL runtimes were unavailable.

Review comment:

- [P2] Lock all linked reports before deleting the problem — api/src/main/java/com/codingmon/api/report/ReportRepository.java:126-127
  If an administrator reopens a `RESOLVED` or `REJECTED` report during problem deletion, this UPDATE leaves that report unlocked. After this statement finishes, `update()` can commit `RECEIVED` while `problem_id` remains non-null; changing the status does not acquire the parent problem's FK lock. The subsequent `ON DELETE SET NULL` then violates V5's check constraint, rolling back an otherwise valid deletion and returning a misleading `409 PROBLEM_IN_USE`. Lock all linked report rows before marking pending reports, or otherwise serialize reopening with problem deletion.