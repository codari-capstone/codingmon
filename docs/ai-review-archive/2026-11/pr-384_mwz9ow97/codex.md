The new hint workflow can discard an edited draft when a user follows the upgrade link. It also mishandles line-boundary edits and can leave highlights visible after the analysis that produced them is no longer shown.

Full review comments:

- [P1] Preserve the draft when opening pricing from a locked hint — web/src/features/solve/SolveHints.tsx:109-109
  A free-plan user who edits their code and then clicks “프로 시작하기” loses those edits. `HintSteps` opens `/pricing` in the same tab, so `SolveProblem` unmounts and calls `forgetProblemDrafts`; going Back restores the submitted code, not the edited draft. Open the upgrade link in a new tab when `HintSteps` is embedded here, as the full-analysis link already does.

- [P2] Track changes to line content at newline boundaries — web/src/features/solve/suspectHighlight.ts:49-54
  Backspacing at the start of a marked line deletes the preceding newline. Because that deletion ends at `line.from`, `touched` treats it like deleting a whole preceding line and moves the highlight onto the merged line, even though its code changed. Conversely, pressing Enter at the end of a marked line clears the highlight even though its text is unchanged. Distinguish edits that preserve the mapped line’s content from those that join or modify it, and cover both boundaries in the state-field tests.

- [P2] Clear editor highlights when the analysis is withdrawn — web/src/features/solve/SolvePage.tsx:190-193
  Once marks have been reported, `left` takes precedence even if a refetch changes the analysis to missing, pending, or blocked. The hint panel disappears, but the yellow lines and their explanation remain. Scope `left` to the displayed analysis and have `CodeEditor` dispatch an empty mark set when marks are cleared; its `if (view && suspectKey)` guard currently ignores that transition.

- [P2] Retain the hint context across a language switch and reload — web/src/features/solve/SolvePage.tsx:428-428
  On a retry, switching to C++ and back to Python keeps the hints only until the next reload. `setChosen` replaces the history entry without its retry state; the in-memory `retry` masks this until remount, when the analysis query is disabled and the panel disappears. Preserve the validated retry state on language-only navigation, while still clearing it when a submission is made.

- [P2] Let long suspect-line lists wrap on narrow screens — web/src/features/solve/SolveHints.tsx:98-103
  `Badge` defaults to `whitespace-nowrap` and a fixed height. With five multi-digit suspect lines on a phone, the badge can overflow the panel or leave the adjacent `flex-1` summary only a few pixels wide. Use the wrapping, auto-height badge treatment already used by `AnalysisPanel`, and let the summary take its own row when space is short.

- [P3] Guard against a missing retry before reading its code — web/src/features/solve/SolvePage.tsx:193-193
  For a problem-detail response with `languages: []`, a normal non-retry visit has both `language` and `retried?.language` equal to `undefined`. The comparison falls through to `retried.code` and throws, whereas the previous workspace could still display the statement without an editor. Check `retried` explicitly before comparing languages or reading its code.

- [P3] Wait for the analysis before asserting that hints stay hidden — web/src/features/solve/SolvePage.test.tsx:1429-1432
  The heading and execution notice only establish that the workspace loaded; neither waits for the independent analysis query. With a slower analysis response, these cases can pass before the failed or blocked result arrives, even if that result would incorrectly render a panel. Wait for the analysis query to settle and its update to render before checking absence.