Concurrent email-code requests can bypass the documented issuance limits and invalidate a code immediately after issuance. Java tests could not be run because the environment has no JDK.

Review comment:

- [P2] Serialize email-code issuance before checking quotas — api/src/main/java/com/codingmon/api/auth/EmailCodeService.java:67-73
  When requests for the same email overlap, both can pass these checks before either commits. If the first transaction commits before the second calls `invalidateActive`, the second invalidates the newly issued code and inserts another successfully; the unique active-code index does not prevent this. This bypasses both the one-minute interval and the five-per-day limit, and can deliver an already-invalid code. Serialize issuance by email and purpose before reading the quotas, keeping that protection through insertion.