A concurrent report-state change can cause valid problem deletions to fail with a misleading conflict response. Runtime tests could not be run because Java and PostgreSQL are unavailable.

Review comment:

- [P2] Lock all reports before marking a problem deleted — api/src/main/java/com/codingmon/api/report/ReportRepository.java:126-127
  If a resolved or rejected report is reopened concurrently with problem deletion, this statement skips—and does not lock—that report. `ReportRepository.update()` can therefore commit `RECEIVED` after this statement but before the problem is deleted. The subsequent `ON DELETE SET NULL` violates V5's check constraint, rolling back an otherwise valid deletion and returning `409 PROBLEM_IN_USE` even when no user records exist. Lock all reports for the problem before updating pending statuses, or otherwise serialize reopening with deletion.