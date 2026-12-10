The new storage logic can still discard failed or pending submissions before the user recovers them. It can also retain unanswered code after it should be cleared because route unmounts and per-key flags do not reliably represent editor visits or request lifetimes.

Full review comments:

- [P2] Keep failed submissions until the user can reopen the draft — web/src/features/solve/savedCode.ts:202-203
  If the user leaves the solve page via an in-app link and the POST then fails, the only copy of the failed submission is now an ordinary draft. Returning directly to the problem through the address bar calls `settleSavedCodeOnLoad('navigate', ...)`, which deletes that draft before the editor reads it. Preserve a recovery marker for failures that arrive after departure so the first return works for a full-page navigation as well as an in-app navigation.

- [P2] Track when unanswered code actually reaches the editor — web/src/features/solve/savedCode.ts:308-312
  This cleanup treats every `SolveProblem` unmount as proof that the user reopened the code. If the problem request fails after a reload and the user goes back, it deletes the only held copy even though `Workspace` never rendered. Conversely, if the editor does open and the user leaves through the address bar, React cleanup never runs and `settleSavedCodeOnLoad` preserves the held key indefinitely. Mark the code as reopened when the workspace loads successfully so both navigation paths honor [SOLVE-11](docs/feature-spec.md#L66).

- [P2] Track pending submissions per request, not just per storage key — web/src/features/solve/savedCode.ts:198-201
  A user can submit A, leave and reopen the same problem while A is pending, then submit B in the same language because the remounted button has a fresh mutation. If B fails first, its rollback restores A's held value but deletes the shared `sending` marker. Leaving again then erases A as unanswered while its POST is still active, and neither a later success nor failure can recover the removed hold. Track the pending attempt that owns each held value, or prevent a second submission for that key across remounts.

- [P2] Retire the pending marker for requests aborted during pagehide — web/src/features/solve/savedCode.ts:195-196
  If the rejection callback runs after `pagehide`, this return preserves the held code but also leaves its key in `sending`. When the browser restores that document from the back/forward cache, `pageshow` resets only `documentLeaving`; startup does not run again. The settled request is therefore still considered active, so neither leaving the solve page nor viewing a matching judgment clears its code. Remove the aborted attempt from pending tracking while preserving its held value.