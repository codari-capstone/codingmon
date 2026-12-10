The patch introduces a concurrent report-update race that can abort valid problem deletions and rejects contract-valid Unicode input. Runtime tests could not be run because Java and PostgreSQL are unavailable.

Full review comments:

- [P2] Lock all reports before applying the deletion status sweep — api/src/main/java/com/codingmon/api/report/ReportRepository.java:126-127
  If another admin reopens a `RESOLVED` or `REJECTED` report after this UPDATE but before the problem is deleted, the update succeeds because this sweep never locked that report. The subsequent `ON DELETE SET NULL` then violates V5's status CHECK, rolling back the problem deletion and returning a misleading `409 PROBLEM_IN_USE` even without user records. Lock all reports for the problem before changing their statuses, or otherwise serialize reopening with deletion.

- [P2] Count Unicode code points for the report length limit — api/src/main/java/com/codingmon/api/report/ProblemReportController.java:39-40
  For text containing supplementary Unicode characters, `String.length()` counts UTF-16 units rather than the code points counted by OpenAPI `maxLength` and PostgreSQL `VARCHAR(1000)`. For example, 999 ASCII characters plus one emoji satisfies the 1,000-character contract but receives `INVALID_REPORT_CONTENT`. Use `codePointCount` on the original text here and in the equivalent `adminMemo` check.