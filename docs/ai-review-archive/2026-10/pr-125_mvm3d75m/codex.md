Submission state can be lost during responsive remounts, and duplicate submissions remain possible while the result route loads. Tests could not be run because frontend dependencies are not installed.

Full review comments:

- [P2] Keep the submission mutation above the responsive layout — web/src/features/solve/SubmitButton.tsx:28-29
  If the viewport crosses the 64rem breakpoint while a submission is pending, `Workspace` replaces the editor tree and remounts `SubmitButton`. The new mutation starts idle, while the old mutation's per-call `onSuccess` callback no longer runs after its observer unmounts. Consequently, an accepted submission never navigates to its result, and the enabled replacement button permits another submission. Hoist the mutation into `Workspace`, outside the responsive branches.

- [P2] Keep submission disabled until result navigation completes — web/src/features/solve/SubmitButton.tsx:50-54
  When the POST succeeds but the lazy `/submissions/:id` route is still loading, `isPending` becomes false while the solve page remains mounted. This enables the button again, allowing another click to create a duplicate submission before navigation completes. Keep the button locked after acceptance or explicitly track navigation completion. The immediate destination used by the component test does not exercise this window.