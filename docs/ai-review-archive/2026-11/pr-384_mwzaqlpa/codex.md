The solve panel can show stale hint progress, steal focus during editing, and point learners to lines that no longer match the analysis or the draft. The new-tab analysis link also fails for newly created submissions in the supported mock environment.

Full review comments:

- [P2] Keep focus in the editor when a hint request finishes — web/src/features/solve/SolveHints.tsx:108-108
  On a wide layout, a user can request the next hint and start typing in the adjacent editor before the response arrives. `HintSteps` then unconditionally focuses the newly revealed paragraph, so subsequent keystrokes stop reaching the editor. Only move focus to the hint if the user has not moved it to another control since requesting it.

- [P2] Refresh revealed hints when returning from the full analysis — web/src/features/solve/SolvePage.tsx:436-436
  The full-analysis link opens a separate tab with its own QueryClient. If a user reveals a hint there and returns to the solve tab, `analysisQuery` does not refetch on focus for an unlocked analysis, and completed analyses are not polled. The solve panel still hides the hint and offers to reveal the same step again. Revalidate the active submission on return or propagate hint invalidations between tabs.

- [P2] Treat Python indentation corrections as edits — web/src/features/solve/suspectHighlight.ts:54-54
  Comparing `trim()`ed text keeps a suspect line highlighted when its only change is indentation. In Python, moving a statement out of a loop or into an `if` block can be the entire fix, yet the editor continues to mark it as untouched. Preserve the mark when Enter moves unchanged code to a new line, but distinguish that from an indentation edit on the statement itself.

- [P2] Reset editor marks when the displayed analysis changes — web/src/features/solve/SolvePage.tsx:197-201
  Once the editor reports its initial marks, `left` takes precedence over every subsequent analysis response. If a refetch selects a newer analysis for the same submission, the panel can show new suspect lines while the editor still highlights the old ones; if the analysis disappears, the highlights and yellow-line notice can remain without a panel. Scope `left` to the analysis that produced it and let `CodeEditor` dispatch an empty mark set when marks need clearing.

- [P3] Distinguish submitted line numbers from current editor lines — web/src/features/solve/SolveHints.tsx:99-99
  The badge always shows line numbers from the submitted source. Inserting a line above a suspect statement moves the yellow mark from, for example, line 2 to line 3, but the adjacent panel still directs the learner to line 2. Either display the tracked editor lines while showing that draft or explicitly label the badge as referring to the original submission, including when another language is selected.

- [P3] Drop deleted marks instead of transferring them to identical lines — web/src/features/solve/suspectHighlight.ts:52-54
  If two consecutive lines have the same text and the first is marked, deleting that whole line maps `codeStart` onto the surviving line. The text comparison then highlights that previously unmarked neighbor. This can happen when removing a duplicate statement or an extra C++ closing brace. Check whether the original code anchor was deleted before using text equality to retain the mark.

- [P3] Make the new-tab analysis link work in mock mode — web/src/features/solve/SolveHints.tsx:110-113
  With `npm run dev:mock`, `mockSubmissions` and `mockAnalyses` in `mocks/handlers.ts` are module-local maps. The new tab initializes empty maps, so following this link for a freshly created submission cannot show the analysis the user just opened. Back this flow with mock state shared across tabs and test the destination content, not just the link's `target`.