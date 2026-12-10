Grouped undo and whole-line deletion can leave the editor and hint badge pointing at code the analysis did not flag. Analysis refetches and responsive remounts also leave stale highlights or discard pending-request feedback.

Full review comments:

- [P2] Restore the original highlights when undoing grouped edits — web/src/features/solve/suspectHighlight.ts:32-35
  CodeMirror can combine several edits into one undo transaction with multiple `markSuspectLines` effects. This loop returns on the first effect, which can contain an intermediate snapshot. For example, quickly backspace over two blank lines immediately above a marked line, then undo once: both blank lines return, but the highlight and badge point to the second blank line. Apply the snapshot for the start of the whole undo group and cover grouped undo/redo in the test.

- [P2] Drop a deleted highlight even when the next line is identical — web/src/features/solve/suspectHighlight.ts:55-61
  For an unindented line, `codeStart` is exactly the start of the deletion. `MapMode.TrackDel` returns `null` only for a position strictly inside the deleted range, so deleting the first of two identical unindented lines, including its newline, maps the marker onto the surviving line. The subsequent text comparison keeps it there. Check whether the marked line's content was deleted rather than relying only on this boundary position.

- [P2] Reset highlights when a refetch changes the displayed analysis — web/src/features/solve/SolvePage.tsx:197-205
  Once the editor reports its initial marks, `left` takes precedence over every subsequent analysis response. A focus refetch can select a different prompt-version analysis for the same submission, leaving its new summary paired with the old line numbers; if the response becomes unavailable, the yellow lines and their legend can outlive the panel. Scope `left` to the displayed analysis version, preserve it for hint-only updates, and let `CodeEditor` dispatch an empty mark set when that analysis goes away.

- [P2] Preserve hint-request state across tab and layout changes — web/src/features/solve/SolvePage.tsx:392-395
  On a narrow screen, switching to the editor unmounts `HintSteps` and its `useRevealHint` observer. If the user returns before the request finishes, the button is enabled again; if the request failed while they were editing, the error is gone. Crossing the wide-layout breakpoint has the same effect. Keep the mutation state above those remounts so the returning panel shows the pending request or its error.

- [P3] Verify the retry's problem before showing its hints — web/src/features/solve/SolvePage.tsx:510-515
  When a saved draft exists, the submission query is disabled and `submitted` can be `undefined`. That makes this check accept an analysis without verifying its problem: a mismatched retry history entry shows another problem's hints and lets the user reveal stages for that submission. Carry and validate the problem ID in the retry state, or verify the association without blocking the draft editor.

- [P3] Keep the suspect highlight visible on the active line — web/src/features/solve/suspectHighlight.ts:81-83
  In dark mode, the editor's One Dark theme supplies a `.cm-activeLine` background with higher precedence than this `baseTheme` rule. A suspect line under the cursor therefore loses its yellow background before it has been edited; with line numbers disabled there is no gutter cue either. Give the combined active/suspect state an explicit style and check its computed background, not just the presence of the decoration class.

- [P3] Make the full-analysis link work across tabs in mock mode — web/src/features/solve/SolveHints.tsx:110-113
  With `npm run dev:mock`, `mockSubmissions` and `mockAnalyses` in `web/src/mocks/handlers.ts` are per-page maps. The new tab starts with empty maps, so following this link for a freshly submitted solution cannot show the analysis that was just visible in the editor. Keep the separate tab to protect the draft, but provide shared mock state or a cross-tab fixture and exercise the destination in a browser test.