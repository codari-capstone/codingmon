Language validation leaves an input-dependent database error that violates the endpoint's documented error behavior. Runtime tests could not be run because Java is unavailable.

Review comment:

- [P2] Validate language before binding it to the database query — api/src/main/java/com/codingmon/api/submission/SubmissionController.java:57-59
  An authenticated request with otherwise valid fields and `"language":"\u0000"` passes this validation. PostgreSQL rejects the NUL-containing query parameter, producing an unhandled database exception and HTTP 500 instead of the documented 400 for unknown languages. Validate against `PYTHON`/`CPP`, or deserialize to an enum, before executing the query.