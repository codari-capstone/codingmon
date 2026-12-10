The workspace can retain and overwrite drafts across authenticated-user changes. The patch also introduces avoidable parsing work on every keystroke and incorrect user-facing Python input guidance.

Full review comments:

- [P1] Reset in-memory drafts when the authenticated user changes — web/src/features/solve/SolvePage.tsx:62-65
  If `meQuery` returns a different authenticated user after an account switch in another tab and a reconnect, `RequireAuth` keeps this workspace mounted. Although `opening` reloads the new user's draft, `codeByLanguage` retains the previous user's code and takes precedence. The next edit then overwrites the new user's saved draft with that code. Reset or remount the workspace and editor when the user ID changes, not only when the problem changes.

- [P2] Keep statement parsing out of the editor update path — web/src/features/solve/SolvePage.tsx:144-148
  On the wide layout, every keystroke updates `Workspace` and rerenders this un-memoized `Statement`, causing its unchanged Markdown and KaTeX expressions to be parsed again. The collapsed beginner guide also rerenders its Markdown. For long or math-heavy problems, this puts substantial synchronous work in the typing path. Isolate editor state or memoize the read-only subtrees so typing does not reprocess the problem content.

- [P2] Correct the warning about mixing Python input methods — web/src/constants/beginnerGuide.ts:60-62
  When reading a header with `sys.stdin.readline()` and the remaining input with `sys.stdin.read()`, both operations share the same text buffer, so the remaining input is returned correctly. The buffering problem described here concerns mixing text reads with `sys.stdin.buffer.read()`. This user-visible guide incorrectly teaches that a valid, common input pattern loses data; narrow the warning to mixing text and binary streams.