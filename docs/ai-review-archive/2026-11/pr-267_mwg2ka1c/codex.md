The additive schemas and generated types are consistent, but the prescribed celebration protocol cannot enforce its cross-device once-only guarantee.

Review comment:

- [P2] Claim a badge celebration before displaying it — contracts/openapi.yaml:563-565
  If two devices finish submissions concurrently, both can fetch the same badge with `celebrated: false`. Each then displays it, even if the other device has already acknowledged it. The idempotent POST only prevents duplicate-write errors; it cannot prevent duplicate celebrations, contradicting BADGE-03's cross-device once-only requirement. Define an atomic claim operation that identifies the winning caller before displaying the modal, or explicitly relax that guarantee.