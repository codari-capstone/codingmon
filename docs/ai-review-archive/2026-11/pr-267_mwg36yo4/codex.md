The schema additions and generated types are consistent, but the prescribed display-then-acknowledge protocol cannot enforce the promised one-time celebration behavior across devices.

Review comment:

- [P2] Claim celebrations atomically before displaying them — contracts/openapi.yaml:565-565
  If two tabs or devices fetch badges before either acknowledges them, both receive `celebrated: false` and are instructed to display the same badge. Both subsequent POSTs return 204, so the acknowledgement cannot prevent duplicate celebrations, violating [BADGE-03](../docs/feature-spec.md#L190). Define an atomic claim operation with a distinguishable already-claimed result and require clients to claim before displaying, or explicitly relax the cross-device guarantee.