Invalid language input can cause an unhandled database error rather than the promised validation response. Backend tests could not be run because Java is unavailable.

Review comment:

- [P2] Validate the language enum before querying PostgreSQL — api/src/main/java/com/codingmon/api/submission/SubmissionController.java:53-56
  An authenticated request with valid source code and `language: "PYTHON\u0000"` passes these checks and sends the NUL-containing string to PostgreSQL. PostgreSQL rejects the parameter, causing an unhandled 500 instead of the documented 400 for unknown languages. Validate against `PYTHON` and `CPP` before the repository lookup, preferably by using an enum in `SubmitRequest`.