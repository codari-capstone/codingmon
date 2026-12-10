The new CurrentUser response guarantee is not represented in the schema, leaving the generated API types inconsistent with the documented contract.

Review comment:

- [P2] Require the newly guaranteed CurrentUser fields — contracts/openapi.yaml:1688-1694
  The GET description now guarantees that `email`, `loginMethod`, and `githubUsername` are always present, but `CurrentUser.required` still contains only `id`, `nickname`, and `role`. Consequently, the generated TypeScript makes all three additions optional, and schema validation accepts responses that omit them entirely. Add these fields to `required` and regenerate the types, preserving nullability where appropriate, so the machine-readable contract enforces its stated guarantee ([contract source-of-truth rule](../docs/collaboration.md#L124)).