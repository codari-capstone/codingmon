The contract and generated types do not enforce the new account-field presence guarantees. Otherwise, no actionable regressions were identified in this contract-only change.

Review comment:

- [P2] Mark the guaranteed account fields as required — contracts/openapi.yaml:1690-1696
  The updated response description guarantees `email`, `loginMethod`, and `githubUsername`, but `CurrentUser.required` still lists only `id`, `nickname`, and `role`. Consequently, the generated TypeScript makes all three additions optional and accepts responses missing the login method needed by MY-03. Add these fields to `required`, retaining nullability where appropriate, and regenerate the types so clients and contract checks enforce the documented response shape.