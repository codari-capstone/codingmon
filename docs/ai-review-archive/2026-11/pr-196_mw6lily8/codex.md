The cached user ID introduces a concurrency case where a successful reset leaves refresh tokens usable. The MSW reset handler also remains inconsistent with the new contract. Full tests were unavailable because Java and frontend dependencies are not installed.

Full review comments:

- [P2] Bind the password update to the user whose tokens are revoked — api/src/main/java/com/codingmon/api/auth/PasswordResetService.java:88-88
  If a version-0 account is withdrawn and re-created with the same email between the initial lookup and the UPDATE, `resetPassword(email, ...)` can update the replacement account, while this call revokes tokens for the deleted account's cached ID. Any refresh tokens issued for the replacement account before the UPDATE survive and remain usable through `AuthTokenService.refresh`. Previously, the ID was retrieved inside the transaction after updating the row. Include the fetched user ID in the guarded UPDATE, or retrieve the updated row's ID within the transaction.

- [P2] Mirror the same-password rejection in the reset mock — contracts/openapi.yaml:301-303
  In `npm run dev:mock` and MSW-backed tests, the reset handler in `web/src/mocks/handlers.ts` still accepts a fixture account's existing password, returns 204, and consumes the reset token. This produces the opposite result from the updated contract and prevents the default mock flow from exercising same-password rejection and retry. Add the matching check before `invalidateToken`, preserving the token on rejection, as required by the [contract-change guidance](docs/collaboration.md#L134).