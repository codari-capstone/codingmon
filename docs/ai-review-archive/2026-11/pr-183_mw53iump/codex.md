The machine-readable current-user schema does not enforce the response guarantees introduced by this patch, propagating the mismatch into the generated client types.

Review comment:

- [P2] Require the newly guaranteed current-user fields — contracts/openapi.yaml:1689-1695
  `GET /api/users/me` now promises that `email`, `loginMethod`, and `githubUsername` are always present, but `CurrentUser.required` still contains only `id`, `nickname`, and `role`. Consequently, the generated TypeScript makes all three additions optional, and existing mocks omitting them still satisfy the contract—including the `loginMethod` needed to distinguish GitHub accounts for password changes. Add these fields to `required`, retaining nullability where appropriate, and regenerate the types.