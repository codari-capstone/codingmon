Concurrent email-code requests can bypass the configured send limits and invalidate codes immediately after issuance. Backend tests could not be run because Java is unavailable in the environment.

Review comment:

- [P2] Serialize email-code issuance before checking send limits — api/src/main/java/com/codingmon/api/auth/EmailCodeService.java:58-64
  When two requests for the same email and purpose both read the old send history, request A can commit before request B reaches `invalidateActive`. B then invalidates A’s newly created code and inserts another, so the unique active-code index does not reject either request. Both emails are sent, bypassing the resend interval and potentially the daily limit, while one contains an already-invalid code. Serialize the entire check/invalidate/insert operation per email and purpose, including first issuance.