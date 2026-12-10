The new storage logic can discard the only copy of edited or failed code when navigation overlaps a submission. It also misattributes responses for identical requests and can retain code after the user has viewed it.

Full review comments:

- [P2] Preserve edits made while a submission is pending — web/src/features/solve/savedCode.ts:361-361
  If a user submits A, edits it to B, and leaves before the response arrives, this cleanup deletes B. The held entry contains only A, so B cannot be recovered even if the submission fails. The previous cleanup preserved the draft for an in-flight language. Keep a draft that differs from the pending submission rather than assuming the held entry is an equivalent copy.

- [P2] Keep failed code when the user is editing an unrelated retry — web/src/features/solve/savedCode.ts:214-220
  If a user submits A, leaves, then opens a different submission B through Retry and edits it before A fails, B's draft makes this guard fall through. The failure handler removes A's only copy even though the user never reopened A. A non-null draft is not proof that it is an edit of A; distinguish edits to the original buffer from a draft created on a later visit before removing the held entry.

- [P2] Match successful submissions by request token, not source text — web/src/features/solve/savedCode.ts:279-284
  Leaving and reopening the solver allows a second request with identical source while the first is pending. If the first succeeds, `findLastIndex` assigns its submission ID to the second request. If the second then fails, its release callback cannot find its token, and the first entry remains marked as sending even after its verdict. Pass the token from `useSubmit`'s mutation context to the success handler, just as the failure callback already retains it.

- [P2] Clear all unanswered copies of code the editor has shown — web/src/features/solve/savedCode.ts:249-253
  Two identical submissions can both fail while the user is away. On return, `showOpenCode` moves only the last copy into the draft. Leaving clears that draft, but `readSavedCode` then returns the identical earlier copy, so code the user has already viewed reappears. Remove all unanswered entries matching the displayed source while retaining entries that are still sending or have a submission ID.

- [P3] Recheck visible code on back-forward cache restoration — web/src/features/solve/savedCode.ts:208-209
  When a request fails after `pagehide`, this branch leaves its code held and unanswered. If Back restores the visible editor from the browser cache, React does not remount it and `pageshow` only resets `documentLeaving`. The user can therefore read the code and leave without `showOpenCode` ever claiming it, so it reappears on the next visit. Reconcile the currently displayed code on a persisted `pageshow`.