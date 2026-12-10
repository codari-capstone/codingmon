The harness substantially over-polls AI results compared with the existing browser client, distorting the workload and resulting HTTP measurements.

Review comment:

- [P2] Match the web client's backoff when polling AI results — judge/bench/loadtest/loadtest.js:115-115
  For long-running AI requests, this uses a fixed one-second polling interval, but `analysisPollingInterval` in `web/src/features/ai/analysisQuery.ts`—also used by code reviews—switches to three seconds after 10 seconds and ten seconds after one minute. A 30-minute wait therefore generates about 1,800 GETs instead of 200. This materially inflates API/DB traffic and biases the aggregate HTTP metrics toward polling, making the reported N-user workload unrepresentative of browser usage. Apply the frontend's backoff specifically to AI polling.