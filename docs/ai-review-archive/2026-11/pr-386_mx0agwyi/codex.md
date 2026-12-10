The new tooltip toggle handles repeated taps on one button, but click-only activation can leave multiple explanations open or fail to open one after an abandoned press.

Full review comments:

- [P2] Close the previous tooltip on click-only activation — web/src/components/ui/tooltip.tsx:44-44
  If assistive technology sends a click to the time help button and then to the space help button without moving DOM focus, both explanations stay open. Setting `open` directly bypasses Radix's notification that closes other tooltips, and there is no outside pointerdown or blur to dismiss the first one. Coordinate the active tooltip across buttons and add a test that clicks two different triggers without pointer events and expects only the second explanation to remain.

- [P3] Discard the press snapshot when release occurs off the trigger — web/src/components/ui/tooltip.tsx:30-35
  Pressing an open help button and releasing the mouse outside it closes the tooltip on pointerdown but delivers neither a click nor a pointercancel to the button. `openBeforePress` therefore stays `true`, so the next click-only activation with `detail: 1` reads that stale value and leaves the closed tooltip closed. Clear the snapshot when a press ends without a matching trigger click.