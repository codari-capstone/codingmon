The load-test executor can terminate requests before their AI timeout accounting runs, causing the custom failure metrics to omit stalled requests.

Review comment:

- [P2] Leave enough executor time to record AI polling timeouts — judge/bench/loadtest/loadtest.js:33-33
  When browsing and judging take more than 30 seconds, an AI request that remains `PENDING` reaches the executor's 60-minute limit plus its default 30-second grace period before the later-started `poll(..., 3600)` expires. k6 therefore interrupts the VU before `unexpected{step: 'ai-timeout'}` is recorded, leaving stalled requests out of the custom outcome metrics. Increase the executor budget to cover the preceding phases and AI polling, or bound polling by the remaining scenario time.