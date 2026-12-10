Draft state can cross account boundaries and be lost after background fetch failures. Frontend tests could not be run because dependencies are not installed.

Full review comments:

- [P2] Reset draft state when the authenticated user changes — web/src/features/solve/SolvePage.tsx:62-65
  If session revalidation switches directly from account A to B, such as after an account switch in another tab followed by reconnecting, `RequireAuth` keeps the workspace mounted. Although `opening` updates for B, A's `codeByLanguage` still takes precedence. A's draft remains visible, and the next edit overwrites B's saved draft with it. Reset or key the workspace, including editor history, by user ID as well as problem ID.

- [P2] Preserve the workspace when a background refetch fails — web/src/features/solve/SolvePage.tsx:209-210
  A background refetch failure, such as an API error after reconnecting, sets `error` even while React Query retains the previously loaded problem. This branch then unmounts the stateful workspace and discards its drafts and undo history. When localStorage is blocked or full—the explicitly supported in-memory fallback—retrying permanently loses the user's code. Keep the workspace mounted when cached data exists and handle refetch errors separately from initial-load errors.

- [P3] Limit the Python buffering warning to text/binary mixing — web/src/constants/beginnerGuide.ts:62-62
  Calling `sys.stdin.readline()` followed by `sys.stdin.read()` correctly returns the remaining input because both methods share the same text buffer. The empty-read problem described here arises when switching from text reads to `sys.stdin.buffer.read()`. This user-facing guide incorrectly discourages a valid header-then-body reading pattern; qualify the warning to distinguish text and binary streams.