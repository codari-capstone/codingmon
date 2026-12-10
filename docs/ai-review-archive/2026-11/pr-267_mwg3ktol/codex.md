The schemas and generated types are consistent, but the celebration protocol cannot enforce the specified cross-device once-only behavior under concurrent reads.

Review comment:

- [P2] Claim badge celebrations atomically before displaying them — contracts/openapi.yaml:565-565
  If two tabs or devices read the badge list before either acknowledges it, both receive `celebrated: false` and display the same badge. The subsequent idempotent POSTs cannot prevent this duplicate, violating BADGE-03's cross-device once-only requirement. Define an atomic pre-display claim that identifies the winning caller, or explicitly relax the requirement to best-effort deduplication.