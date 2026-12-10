The report dialog can silently discard edits made during an in-flight submission. Tests could not run because Vitest is not installed in the workspace.

Review comment:

- [P2] Prevent report edits while submission is pending — web/src/features/solve/ReportProblem.tsx:138-142
  With a slow POST, the textarea and type radios remain editable, including after closing and reopening the dialog. The request already contains the earlier values, so edits made while waiting are not submitted; success hides the form, and reopening clears those edits permanently. Disable both controls during `send.isPending`, or preserve edits separately from the submitted draft.