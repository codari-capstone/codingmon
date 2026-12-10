The new Modal loses focus restoration when a descendant autofocuses on mount. Frontend tests could not be run because dependencies are not installed.

Review comment:

- [P2] Capture the opener before autofocus descendants mount — web/src/components/ui/dialog.tsx:76-78
  When the modal contains `<Input autoFocus />`, React focuses that input before Radix's FocusScope runs. Radix skips `onOpenAutoFocus` when focus is already inside the dialog, leaving `opener.current` unset. Closing then falls back to a nonexistent Dialog.Trigger, losing focus instead of returning it to the opener. Capture the return-focus target before the contents mount, or accept an explicit return-focus ref, and cover this case with a regression test.