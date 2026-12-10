The additive schemas and generated types appear consistent, but the celebration protocol cannot satisfy its stated cross-device once-only guarantee under concurrent requests.

Review comment:

- [P2] Claim a celebration before displaying it — contracts/openapi.yaml:565-565
  When two tabs or devices fetch the same badge with `celebrated: false` before either acknowledges it, this display-then-acknowledge sequence makes both show the popup. Returning 204 for both POSTs cannot prevent the duplicate, contradicting the cross-device once-only behavior in [BADGE-03](docs/feature-spec.md#L190). Define an atomic claim that distinguishes the winning client before display, or explicitly relax the once-only guarantee.