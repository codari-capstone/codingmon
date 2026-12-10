The server-side implementation appears sound, but the frontend mock contradicts the new contract. An isolated execution confirmed that submitting the current password succeeds and consumes the token instead of preserving it for retry.

Review comment:

- [P2] Update the reset mock to reject the current password — contracts/openapi.yaml:301-303
  In `npm run dev:mock` and MSW-backed tests, resetting `user@codari.test` to its existing `Codari!test1` still returns 204 and consumes the reset token. The handler in `web/src/mocks/handlers.ts` never checks the current password, so the new rejection-and-retry flow instead reports success; existing mock tests also assert this now-invalid behavior. Add the `SAME_PASSWORD` check before token invalidation and update those tests, consistent with the [API-change procedure](docs/collaboration.md#L134).