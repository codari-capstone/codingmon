The new help buttons expose their explanations to mouse and keyboard users but not to users who tap them on a touchscreen.

Review comment:

- [P2] Make the complexity help buttons work on touchscreens — web/src/features/ai/CodeReviewPanel.tsx:68-71
  On a touch-only device, tapping `?` does not reveal the explanation. The shared `Tooltip` opens on hover or keyboard focus, not on tap, and the button has no separate activation behavior. This leaves mobile users unable to access any of the three definitions. Use a tap- and keyboard-operable disclosure, and test activation rather than focus alone.