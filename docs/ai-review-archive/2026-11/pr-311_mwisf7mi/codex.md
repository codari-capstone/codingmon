Late report mutation responses can expose the previous user's report after an account switch. Successful retries and report replacements also lose keyboard focus.

Full review comments:

- [P1] Guard report mutation callbacks against session changes — web/src/features/report/reportQuery.ts:98-101
  If A starts a report request, then logs out and B logs in before the POST finishes, this callback still runs: clearing queries or the mutation cache does not cancel an executing mutation. It cancels B's report lookup and writes A's report into the shared `['learning-report']` cache, exposing A's statistics and analysis to B. A completed response can remain displayed without further polling. Capture the initiating session/user and discard callbacks after it changes, or scope the cache key by user.

- [P2] Restore focus after retrying or replacing an existing report — web/src/features/report/ReportPage.tsx:253-256
  When a keyboard user successfully retries a failed report or generates today's report from yesterday's, the focused button disappears as the response changes `status` or `reportDate`. This effect only restores focus when the previous report was `null`, so both existing-report paths leave focus on the document body. Keeping the button during the request only postpones that loss. Handle these successful transitions too, moving focus to a stable heading when the initiating button disappears.