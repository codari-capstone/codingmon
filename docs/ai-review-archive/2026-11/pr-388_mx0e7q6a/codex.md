The tooltip changes can undo a rapid click-to-close and leave keyboard focus on the wrong trigger. The highlight change also clears an unchanged suspect line during a multiline replacement.

Full review comments:

- [P2] Cancel the pending hover timer when a click closes the tooltip — web/src/components/ui/tooltip.tsx:72-74
  Move the mouse onto a closed `?` and click twice within the 300 ms hover delay. The first click opens it, but the second prevents both Radix’s pointer-down and click close handlers from running. The original hover timer is therefore still pending: when it fires after release, `:active` is false and the tooltip reopens. Let Radix process the closing click, or cancel the pending hover explicitly, so the second click leaves the tooltip closed.

- [P2] Keep focus on the tooltip trigger after a completed click — web/src/components/ui/tooltip.tsx:53-57
  If the time-help button has keyboard focus and the user hovers over space-help until it opens, clicking space-help closes it but leaves focus on time-help. Cancelling `pointerdown` suppresses the browser’s focus transfer, and the click handler no longer focuses the clicked trigger. The next Enter therefore toggles the wrong explanation. Restore focus on the completed click without letting that focus event toggle the tooltip again.

- [P2] Distinguish line replacements from deletions — web/src/features/solve/suspectHighlight.ts:30-31
  `iterChangedRanges` reports replacements as well as deletions. For example, if `a()` is marked and the user selects `a()\nb()` and pastes `a()\nc()`, this condition drops the mark even though the suspect line is unchanged at the same position. The previous text comparison preserved it. Check the inserted range too, so deleting a line cannot transfer its mark to an identical neighbor, but replacing a block can still preserve its unchanged first line.

- [P3] Verify the resize test actually enters the wide layout — web/src/features/solve/SolvePage.test.tsx:1483-1484
  Both layouts render the `AI 힌트` region, so this assertion passes even if `media.change()` never switches layouts. In that case the original button stays mounted and disabled, and the rest of the test also passes without exercising mutation state across a remount. Assert a wide-only element such as the collapse button, or that the narrow tab list disappeared, before checking the pending state.