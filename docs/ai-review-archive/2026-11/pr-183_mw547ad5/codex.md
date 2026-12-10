The new CurrentUser presence guarantees are not represented in the machine-readable schema or generated client types. The remaining changes revealed no additional actionable defects.

Review comment:

- [P2] Mark the new CurrentUser fields as required — contracts/openapi.yaml:1690-1695
  The GET description guarantees that `email`, `loginMethod`, and `githubUsername` are always present, but `CurrentUser.required` still contains only `id`, `nickname`, and `role`. Consequently, the generated TypeScript declarations make all three optional, and responses omitting them entirely still satisfy the contract. Add these properties to `required` and regenerate the declarations so consumers can rely on the documented presence guarantees, consistent with the [contract-generation rule](docs/collaboration.md#L124).