The new profile-field guarantees are not represented in the schema’s required properties, so the generated contract permits responses that violate the documented API.

Review comment:

- [P2] Require the newly guaranteed CurrentUser fields — contracts/openapi.yaml:1690-1696
  GET `/api/users/me` now promises that `email`, `loginMethod`, and `githubUsername` are always present, but `CurrentUser.required` still contains only `id`, `nickname`, and `role`. Consequently, the generated TypeScript makes all three additions optional, allowing typed responses and mocks to omit the account information required by MY-01/MY-03. Add these keys to `required`, retain nullability where appropriate, and regenerate the types so the machine-readable contract enforces the promise, consistent with the [contract-driven generation workflow](../docs/collaboration.md#L124).