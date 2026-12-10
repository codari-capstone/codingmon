The new request tracking can discard newer edits or an unseen failed submission, and overlapping successful requests leave different saved code depending on response order. These cases affect the recovery behavior the patch is intended to guarantee.

Full review comments:

- [P2] Preserve edits made while a submission is pending — web/src/features/solve/savedCode.ts:371-371
  If the user submits A, edits it into B, and leaves before the response, this cleanup deletes B. The held entry contains only A, so if the request fails, reopening the problem restores A and the newer edits are gone. The previous cleanup protected the pending language’s draft. Preserve a draft that differs from its in-flight snapshot while still clearing unrelated languages.

- [P2] Reset viewed requests across back-forward cache restores — web/src/features/solve/savedCode.ts:421-424
  If the user submits A, edits it into B, and navigates away, the cached document retains A’s token in `onScreen.seen`. If A fails while away, `pageshow` calls `settleSeenCode()` and removes A even though the restored editor displays only B. Clear the previous visit’s seen tokens on `pagehide` and register only the code actually displayed on restore, so A remains recoverable.

- [P2] Make accepted-request cleanup independent of response order — web/src/features/solve/savedCode.ts:250-253
  For two same-language requests A then B, accepting A then B removes A, but accepting B then A keeps both: B skips the still-pending A, and A’s callback later installs its submission ID. Once B is judged, `readSavedCode()` can therefore reopen the superseded A solely because the responses arrived in reverse order. Track that B superseded A so a late acceptance drops A while a late failure can still be recovered.

- [P2] Count an editor as viewed only in a visible document — web/src/features/solve/SolvePage.tsx:179-182
  If a desktop solve page finishes loading in a background browser tab, `wide` is true and `showViewedCode()` converts the unanswered submission into a disposable draft even though the user has not seen it. A subsequent navigation can then clear the only copy. Include `document.visibilityState` in the view lifecycle and register the displayed code when the tab becomes visible.

- [P3] Move viewed code without requiring quota for a second copy — web/src/features/solve/savedCode.ts:82-83
  When an unanswered submission is the only copy and session storage is near its quota, writing the draft can fail because the full source is still in the held list. The exception skips `writeHeld()`, and `forgetProblemDrafts()` no longer removes held entries, so the same code reopens on every visit despite having been viewed. Make the transition without requiring space for two copies, while retaining a recoverable copy if the move fails.