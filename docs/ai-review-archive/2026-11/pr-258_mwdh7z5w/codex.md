The new modal fails to restore keyboard focus when mounted already open. Tests could not be run because frontend dependencies are not installed.

Review comment:

- [P2] Capture the opener when the modal mounts already open — web/src/components/ui/dialog.tsx:74-78
  When a caller conditionally mounts `<Modal open={true}>`, `wasOpen` starts as `true`, so this branch never captures the focused opener. Closing then leaves `opener` null, and Radix cannot restore focus because this wrapper has no `DialogPrimitive.Trigger`; keyboard focus falls back to the document instead. Capture the opener on an initially open mount as well as on subsequent false-to-true transitions, and cover conditional mounting in the focus-restoration tests.