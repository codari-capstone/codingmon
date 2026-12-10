The new blocking GitHub requests can indefinitely occupy API request threads during an upstream stall. Backend tests could not be run because Java is unavailable in this environment.

Review comment:

- [P2] Configure bounded timeouts for GitHub HTTP requests — api/src/main/java/com/codingmon/api/auth/GitHubClient.java:25-25
  If either GitHub endpoint accepts a connection but stops responding, this default client has no configured response/read timeout. Both requests execute synchronously on the callback's servlet thread, so the login can hang indefinitely instead of reaching the error redirect; enough stalled logins can exhaust request threads and affect unrelated API endpoints. Configure explicit connection and response/read timeouts for both calls.