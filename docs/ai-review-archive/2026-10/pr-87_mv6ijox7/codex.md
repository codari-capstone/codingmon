The migration changes prevent startup against databases that already applied V1. The new specifications also contain token-revocation and hint-statistics defects.

Full review comments:

- [P1] Preserve V1 and apply the changes in a new migration — api/src/main/resources/db/migration/V1__initial_schema.sql:5-6
  `origin/develop` already contains V1 from commit `6197c1d`. For databases initialized from that branch, editing this file causes a Flyway checksum mismatch and prevents API startup. Repairing the checksum alone would not apply these schema changes. Restore V1 and add a forward migration, as required by the [migration policy](docs/database-schema.md#L82).

- [P2] Reject pre-reset tokens issued within the reset second — docs/database-schema.md:31-31
  Under this specification, a token issued at 12:00:00.100 survives a password reset at 12:00:00.900: its second-resolution `iat` equals the truncated `password_changed_at`, so the strict earlier-than comparison never rejects it. It remains usable until normal expiry, contradicting the promised immediate logout. Specify a revocation generation or another cutoff/issuance scheme that distinguishes pre-reset tokens within the same second.

- [P2] Update hint statistics when a hint is revealed — docs/database-tables.md:188-188
  Updating this row only when judging completes misses subsequent hint revelations. For example, a user can receive an incorrect verdict, open level-3 hints, and generate an eligible learning report without submitting again; the stored hint maximum remains 0, producing incorrect hint averages and weakness scores. Keep completion-only updates for attempts and solved status, but also update `max_revealed_hint_level` when hints are opened before the first solve.