The new quota-refresh mechanism stops permanently after a transient failure exhausts query retries, leaving stale quota restrictions in place. Component tests could not be run because dependencies are not installed.

Review comment:

- [P2] Re-arm the quota reset check after failed refetches — web/src/features/ai/AiRequest.tsx:83-87
  If the reset-time quota request and its retry fail, both `resetsAt` and `dataUpdatedAt` remain unchanged, so this one-shot timer is never re-armed. With `refetchOnWindowFocus: false` and the exhausted request button disabled, the user remains blocked after the server recovers until another action refreshes the cache or remounts the page. Schedule a bounded follow-up after failed refetches rather than relying solely on successful cache updates.