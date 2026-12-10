The refresh-token grace handling retains a response-ordering race that defeats the documented concurrent-tab recovery. Backend tests could not be run because Java is unavailable in the environment.

Review comment:

- [P2] Make grace-window refresh retries safe across response ordering — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:66-72
  With concurrent tabs, the winning refresh commits and releases the user lock before `AuthController` delivers `Set-Cookie`. If that response is delayed, another tab can receive this 401 and complete the documented single retry using the old cookie, receiving another 401 and triggering an unnecessary login redirect. Database serialization does not guarantee cookie installation. Make grace-window reuse recoverable through idempotent rotation or a distinguishable retryable response with coordinated client retries.