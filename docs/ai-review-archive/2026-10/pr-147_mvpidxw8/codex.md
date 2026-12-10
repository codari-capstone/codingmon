Ordinary admin saves leak database connections, eventually exhausting the shared pool. Publication also incorrectly accepts whitespace-only sources. Tests could not be run because Java is unavailable.

Full review comments:

- [P1] Close the JDBC stream used to resolve tags — api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:151-155
  Every create/update request with nonempty tags opens a JDBC-backed stream here, but `collect()` does not close it. Since `tagIds()` runs before the transactional save, its connection is never returned to the pool. Repeated saves exhaust the pool and cause database requests throughout the application to time out. Use `list().stream()` for this small result or close the stream with try-with-resources.

- [P2] Apply the same blank-source check when publishing — api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:363-363
  A draft with `sourceName` containing only tabs or newlines passes this predicate because PostgreSQL's default `trim()` removes only spaces. When the other conditions are met, publication succeeds without a meaningful source, although `textConditions()` rejects that same value when updating a published version. Use consistent whitespace handling so publication rejects blank sources too.