The authentication limits have concurrency bypasses, and proxy routing causes unrelated users to share the signup quota. Login also retains unbounded attacker-controlled email values. Backend tests could not be run because Java is unavailable.

Full review comments:

- [P1] Preserve active locks when concurrent login failures finish — api/src/main/java/com/codingmon/api/auth/AuthRateLimiter.java:43-45
  When six login requests pass `isLoginLocked` before their password checks finish, the fifth failure creates a lock, but the sixth resets it to `(1, null)` because any non-null `lockedUntil` triggers the reset. Repeated concurrent requests can therefore bypass the five-minute lock required by [COM-07](docs/feature-spec.md#L26). Preserve an active lock and reset the counter only after its expiry.

- [P1] Resolve the trusted client address before limiting signup — api/src/main/java/com/codingmon/api/auth/AccountController.java:43-43
  With the Vite/ALB proxy routing documented in `web/src/api/client.ts`, `getRemoteAddr()` identifies the proxy because forwarded-header handling is not configured. Unrelated clients consequently share its 20-request daily bucket, and exhausting that bucket prevents further signups through that proxy until the UTC reset. Configure trusted-proxy address resolution before applying the [per-client IP quota](docs/feature-spec.md#L32).

- [P2] Serialize email quota checks with code replacement — api/src/main/java/com/codingmon/api/auth/EmailCodeService.java:47-53
  Two concurrent sends can both pass these checks before either inserts. If the first then commits before the second executes `invalidateActive`, the second invalidates the newly issued code and inserts another without violating the unique index. Both requests succeed, bypassing the one-minute interval and potentially exceeding the [five-per-day limit](docs/feature-spec.md#L32). Serialize the checks and replacement for each normalized email/purpose rather than relying on the active-row unique index.

- [P2] Bound login email size before retaining failure keys — api/src/main/java/com/codingmon/api/auth/AccountService.java:92-95
  Unlike signup, login accepts email strings without the 320-character bound. Every failed lookup subsequently retains the entire lowercased value in `loginFailures` until the next UTC day. An unauthenticated caller can submit distinct multi-megabyte email values and accumulate substantial retained heap without encountering the per-email lockout. Reject oversized emails before the database lookup and limiter insertion while preserving the generic login-failure response.