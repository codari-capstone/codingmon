Refresh-token cleanup undermines reuse detection for active families, and concurrent refreshes can incorrectly trigger login redirects. Backend tests could not be run because Java is unavailable.

Full review comments:

- [P2] Retain replay evidence while a token family remains active — api/src/main/java/com/codingmon/api/auth/RefreshTokenRepository.java:24-26
  A rotated token can expire while its successors remain valid because every rotation grants another seven days. Deleting that token removes the hash-to-family mapping, so subsequent reuse fails at `findUserIdByTokenHash` without calling `revokeFamily`. An active compromised session therefore survives despite the [promised family revocation](contracts/openapi.yaml#L30). Retain replay records until the family has no valid descendants, or preserve an equivalent lookup.

- [P2] Make concurrent refresh retries wait for the replacement cookie — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:67-72
  When two tabs refresh together, the winning transaction releases its lock before its HTTP response delivers `Set-Cookie`. The losing request can therefore receive this 401 and complete the [prescribed single retry](contracts/openapi.yaml#L28-L29) while the browser still holds the old cookie. Both attempts fail, sending a legitimate user to login despite a successful rotation. Coordinate retries with completion of the winning response, or provide an idempotent grace-period recovery instead of assuming the replacement cookie has arrived.