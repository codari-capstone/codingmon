The email-code issuance transaction does not enforce its send quotas under concurrent requests. Runtime tests could not be run because Java is unavailable in the environment.

Review comment:

- [P2] Serialize email-code issuance before checking send quotas — api/src/main/java/com/codingmon/api/auth/EmailCodeService.java:57-63
  Concurrent requests for the same email can both read the old send time and count. If the second reaches `invalidateActive` after the first transaction commits, it invalidates the newly created code and inserts its own successfully. The unique active-code index therefore does not prevent both emails from being sent, bypassing the one-minute interval and potentially the five-per-day limit. Serialize issuance per normalized email/purpose before checking the quotas, or use an equivalent database concurrency guarantee.