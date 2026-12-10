Two concurrency defects in refresh-token handling can reject legitimate sessions or revoke newly rotated token families. Backend tests could not be run because Java is unavailable.

Full review comments:

- [P2] Make grace-period retries independent of response order — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:69-72
  When two tabs refresh the same cookie, the winning transaction releases its lock before its HTTP response delivers `Set-Cookie`. The losing request can therefore receive this 401 and complete the [documented retry](contracts/openapi.yaml#L28-L29) while the browser still holds the old cookie. Both attempts fail, requiring login despite a successful rotation. Make grace-period requests recoverable, or coordinate retries with completion of the winning response instead of assuming the cookie has already changed.

- [P2] Capture the rotation timestamp after acquiring the user lock — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:59-59
  Under lock contention, two legitimate refresh requests can enter at t=0 and t=11, then acquire the lock sequentially at t=12. The first records `revokedAt=0` through `replaceWith(..., now)`; the second compares that against t=1 and revokes the newly issued family, although rotation happened only moments earlier. This violates the [10-second reuse grace](contracts/openapi.yaml#L28-L30). Capture the timestamp after acquiring the lock so waiting time is not counted as time since replacement.