The report mutation can expose a previous user’s report after an account switch. Date rollover and long AI text also cause UI regressions; the full test suite could not run because web dependencies are not installed.

Full review comments:

- [P1] Discard report responses after the initiating session ends — web/src/features/report/reportQuery.ts:70-73
  If user A starts creating a report, logs out, and user B logs in before the POST resolves, this callback writes A’s report into B’s shared cache. Clearing queries in `useLogout` or `adoptSession` does not cancel mutation callbacks; this callback can also cancel B’s in-flight report query. Check that the initiating session/user is still current before cancelling queries or storing the response.

- [P2] Recompute report eligibility when the UTC date changes — web/src/features/report/ReportAnalysis.tsx:49-49
  When a completed report remains open across UTC midnight, `stale` never updates unless something else rerenders the component. Completed reports stop polling, and window-focus refetching is disabled, so the button for creating today’s report remains absent even after the advertised 9 a.m. reset. Add a date-boundary update or visibility-based date check so users need not reload or navigate away.

- [P2] Allow long AI text to wrap inside report cards — web/src/features/report/ReportAnalysis.tsx:142-143
  A valid AI response containing a long unspaced problem title or identifier can overflow the card and mobile viewport: `break-keep` prevents intra-word wrapping, and there is no emergency wrapping rule. The same issue affects the explanation and practice paragraphs. Apply `overflow-wrap:anywhere` or an equivalent fallback to these model-generated text fields, as the existing analysis panel does.