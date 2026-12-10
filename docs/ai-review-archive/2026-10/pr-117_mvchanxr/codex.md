Language validation allows malformed input to cause a database exception rather than the specified client-error response. Backend tests could not be run because Java and Gradle are unavailable.

Review comment:

- [P2] Validate the language allowlist before querying PostgreSQL — api/src/main/java/com/codingmon/api/submission/SubmissionController.java:53-56
  An authenticated request with otherwise valid fields and JSON `"language":"PYTHON\u0000"` passes this validation and sends the decoded NUL to `findPublishedVersion`. PostgreSQL rejects NUL-containing text parameters, producing an unhandled database exception and HTTP 500 instead of the documented 400 for an unknown language. Validate against `PYTHON` and `CPP`, or deserialize to an enum, before executing the query.