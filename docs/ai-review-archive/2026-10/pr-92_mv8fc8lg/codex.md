Concurrent refreshes can incorrectly force legitimate users to log in again, and the contract requires the generated browser client to supply an HttpOnly value. Java tests could not be run because Java is not installed in the environment.

Full review comments:

- [P2] Make concurrent refresh retries safe against response reordering — api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:67-72
  When two tabs refresh together, the first transaction can commit before its response installs the replacement cookie. The second request then receives this 401, and its documented single retry can still send the old cookie and receive another 401, incorrectly sending a legitimate user to login. The database lock does not synchronize browser cookie updates. Make the grace-period protocol recoverable through coordinated refreshes or an idempotent response instead of assuming the winning response has already arrived.

- [P2] Model the HttpOnly cookie as authentication, not a required parameter — contracts/openapi.yaml:33-38
  Under the repository's [type-generation workflow](docs/collaboration.md#L124), this declaration produces a required `params.cookie.refresh_token` argument for the typed client in `web/src/api/client.ts`. Browser JavaScript cannot read that value because the cookie is HttpOnly; the existing `credentials: 'same-origin'` setting must let the browser supply it automatically. Represent it as an `apiKey` cookie security scheme instead, so the generated refresh call does not require an inaccessible token value.