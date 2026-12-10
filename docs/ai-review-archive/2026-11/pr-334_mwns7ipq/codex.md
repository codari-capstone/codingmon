The contract leaves checkout retries unsafe after an unknown payment result and allows old cancellation notifications to revoke a newly paid subscription. These lifecycle rules should be corrected before implementation.

Full review comments:

- [P2] Track unresolved checkout attempts before accepting retries — contracts/openapi.yaml:776-778
  If PortOne charges successfully but both synchronous calls fail, this endpoint returns 503 before the webhook activates the subscription. A retry during that gap passes the `ACTIVE`/`CANCEL_SCHEDULED` check; the user-row lock only serializes requests and does not prevent another payment afterward. Define a durable unresolved attempt and require retries to reconcile or reuse its payment ID before charging again. Without that rule, the contract permits duplicate charges and cannot guarantee that a second checkout returns 409.

- [P2] Scope cancellation effects to the current paid period — contracts/openapi.yaml:1629-1629
  If a cancellation webhook sets the subscription to `NONE`, the user subscribes again, and PortOne redelivers the old cancellation, this unconditional transition ends the newly paid subscription. Re-fetching the old payment does not prevent this because it still reports cancellation. Require an already-applied cancellation to be a no-op, and only revoke entitlement when the cancelled payment funds the current subscription period.