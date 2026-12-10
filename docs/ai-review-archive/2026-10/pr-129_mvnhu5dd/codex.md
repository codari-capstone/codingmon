The new polling endpoint can exhaust the database connection pool through nested, nontransactional queries. The queries should share a connection or avoid overlapping connection lifetimes.

Review comment:

- [P2] Reuse one connection for the nested sample-result queries — api/src/main/java/com/codingmon/api/submission/SubmissionRepository.java:98-98
  When concurrent polls fill the connection pool, each outer query can hold a connection while `findSampleCases` waits for another, causing connection timeouts and failed requests. Neither this method nor its GET controller establishes a transaction, so the nested JDBC query obtains a separate connection. Add `@Transactional(readOnly = true)` to `findSampleRun`, as already done for nested queries in `ProblemRepository.findPublished(long)`, or execute the cases query after releasing the outer connection.