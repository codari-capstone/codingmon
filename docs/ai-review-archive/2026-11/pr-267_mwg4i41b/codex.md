The schema additions and generated types are consistent, but the specified celebration protocol cannot enforce the required cross-device single-display behavior under concurrent requests.

Review comment:

- [P2] Claim a badge celebration before opening the dialog — contracts/openapi.yaml:565-565
  If two devices finish judging concurrently, both can fetch the same badge with `celebrated: false` before either acknowledges it. Both then display the dialog, and both POSTs return 204, violating the cross-device single-display requirement in [BADGE-03](../../docs/feature-spec.md#12-배지). Acknowledging after display cannot prevent this race; define an atomic claim operation that identifies the winning client before it opens the dialog.