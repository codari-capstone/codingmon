The load-test script silently omits sample-run failures from its error metrics. The deployment instructions also omit the API concurrency override needed to reproduce the documented configuration.

Full review comments:

- [P2] Record sample-run errors and timeouts — judge/bench/loadtest/loadtest.js:89-89
  When a sample run returns `JUDGE_ERROR`, `finished` accepts it and this line records latency without incrementing `judge_error`. If polling times out, it silently continues without incrementing `unexpected`. Both cases can therefore produce a completed flow with no recorded application errors, masking failures under load. Retain and inspect the polling result, accounting for errors and timeouts as the submission phase does.

- [P2] Document the matching API worker-count override — infra/README.md:65-65
  On a fresh deployment following these instructions, the API still defaults to one worker (`app.llm.workers=${LLM_WORKERS:1}` in `application.properties`); neither the API environment example nor the load-test preparation sets `LLM_WORKERS`. Increasing only Ollama parallelism therefore leaves AI requests serialized and does not reproduce the stated five-worker benchmark configuration. Explicitly include `LLM_WORKERS=5` in the API environment setup.