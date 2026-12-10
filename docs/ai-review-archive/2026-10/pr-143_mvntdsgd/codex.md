The new sample-run flow mishandles terminal polling errors and expired sessions, and long output can overflow the mobile layout. The full test suite could not be run because web dependencies are not installed.

Full review comments:

- [P2] Clear the busy state when polling stops on an error — web/src/features/solve/SampleRun.tsx:181-182
  If a poll returns a non-retryable error such as 404 after a QUEUED or RUNNING response, `pollingInterval` stops polling but React Query retains the previous result. This expression therefore keeps the Run button disabled and the headline reporting execution indefinitely. Apply the same `isDeadEnd` decision used by polling to the displayed state and allow recovery.

- [P2] Handle unauthorized responses from result polling — web/src/features/solve/sampleRunQuery.ts:77-77
  If the session expires after the POST succeeds and token refresh fails, the GET query returns 401 without calling `forgetSessionIfUnauthorized`; that handler is attached only to the mutation. The cached user remains populated, so `RequireAuth` does not redirect to login and the user remains on the editor with an authentication error. Observe `poll.error` and invalidate the session as `SubmissionResultPage` already does.

- [P2] Constrain the output grid's mobile column width — web/src/features/solve/SampleRun.tsx:117-119
  Below the `sm` breakpoint, this grid uses an implicit auto-sized column. A long output line, such as one produced by `print('x' * 1000)`, gives the `Output` wrapper a large minimum width, expanding the column beyond the viewport instead of scrolling inside its nested `pre`. Add `grid-cols-1` or constrain the grid children with `min-w-0` so sample output does not make the mobile page overflow horizontally.