The contract and generated types are consistent, but the celebration protocol cannot enforce the specified cross-device deduplication under concurrent requests.

Review comment:

- [P2] Claim celebrations atomically before displaying them — contracts/openapi.yaml:565-565
  If two devices finish submissions concurrently, both can fetch the same badge with `celebrated: false` before either acknowledges it. This show-then-acknowledge sequence displays the popup twice, and returning 204 for both acknowledgements cannot prevent that, violating [BADGE-03](docs/feature-spec.md#L190)'s cross-device one-time requirement. Define an atomic claim operation whose result determines whether the client should display the popup, or explicitly relax the guarantee.