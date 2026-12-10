The recovery logic can delete unanswered code that was never displayed and retain code that was already viewed or judged. Overlapping submissions also expose gaps in how pending requests and prior saved entries are tracked.

Full review comments:

- [P1] Wait until the editor is visible before claiming recovered code — web/src/features/solve/SolvePage.tsx:177-183
  On narrow screens, `Workspace` opens the statement tab and keeps the editor mounted but hidden. This effect still claims the selected language’s unanswered code. If the user reads only the statement and navigates away, `forgetProblemDrafts` deletes the only recoverable copy without the user ever seeing it. Gate the claim on the editor tab being active or the wide layout being visible.

- [P2] Preserve a held submission when a different draft is displayed — web/src/features/solve/savedCode.ts:291-293
  If a user submits A, edits it to B, and reloads before the response, `readSavedCode` opens draft B. The draft check here skips the copy but still calls `dropHeld`, deleting A even though the editor never displayed it and the server may not have accepted it. Keep B as the preferred draft, but only consume the held entry if its code matches what was opened.

- [P2] Retain unopened code when a later submission is accepted — web/src/features/solve/savedCode.ts:238-241
  After A fails off-screen, the user can open a different submission B through Retry without displaying A. Submitting B saves A in `before`, but accepting B rewrites the entry as just `{ code, submissionId }`. Even if B is subsequently judged, A can never be recovered. Preserve still-protected predecessors when recording the new submission ID.

- [P2] Apply judgements to saved predecessors before restoring them — web/src/features/solve/savedCode.ts:266-269
  If accepted submission A is awaiting judgement and a later submission B fails off-screen, A sits in B’s `before` snapshot. When `BadgeCelebrator` observes A’s completed result, `forgetJudgedCode` checks only B and misses A. Opening B later restores the already-judged A, so it reappears on subsequent visits. Remove the matching entry even when it is a predecessor, leaving B intact.

- [P2] Recheck a displayed submission when its request fails — web/src/features/solve/SolvePage.tsx:181-183
  If the user leaves and reopens the same editor before the response, the claim initially does nothing because the request is still pending. When it later fails, the original unmounted workspace calls `releaseCode(true)`, and none of this effect’s dependencies change in the reopened workspace. Leaving again therefore retains code the user already viewed. Notify the active editor when that request settles so it can claim the displayed copy.

- [P2] Track pending status per submission rather than per language — web/src/features/solve/savedCode.ts:58-59
  With two requests for the same language, the newer request can fail after the user leaves while the older one is still pending. The newer code remains at the head, but `isSending` returns true for it solely because of the older request. Reopening the newer code cannot claim it, and even a matching judgement cannot clear it. Associate the pending marker with the individual held entry so another request cannot keep it pending.

- [P3] Avoid recursively escaping the saved submission history — web/src/features/solve/savedCode.ts:205-207
  Each submission embeds the previous *serialized* entry as a string and escapes it again. Repeated same-language retries that leave an unanswered predecessor therefore grow the stored value exponentially: 20 entries containing only `print(1)` exceed nine million characters. Once the storage quota is hit, the caught write failure silently leaves the newest submission unprotected. Store structured entries serialized once, or use separate keyed records.