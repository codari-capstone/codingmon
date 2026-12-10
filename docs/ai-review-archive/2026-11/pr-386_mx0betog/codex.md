The new help buttons can leave two explanations open during mixed keyboard and mouse use, and they do not expose their toggle state to screen readers. A middle-button press can also cause the next click-only activation to be ignored.

Full review comments:

- [P2] Close the hovered tooltip when reopening the focused one — web/src/components/ui/tooltip.tsx:53-55
  Tab to the time help button, hover the space help button until its tooltip opens, then press Enter without moving the pointer. Focus is still on the time button, so `focus()` does nothing. The direct `setOpen(true)` bypasses Radix’s notification that closes other tooltips, leaving both explanations visible. Coordinate the active tooltip across the buttons and cover this mixed keyboard-and-mouse sequence in a test.

- [P2] Expose the help button’s expanded state to assistive technology — web/src/components/ui/tooltip.tsx:27-30
  With `openOnClick`, the button now toggles an explanation, but it reports neither expanded nor collapsed. Radix’s `aria-describedby` supplies the explanation while open; it does not tell a screen-reader user whether activating the focused button will show or hide it. Set `aria-expanded` from `open` for the click-toggle variant only.

- [P3] Ignore non-primary presses when saving the toggle state — web/src/components/ui/tooltip.tsx:30-32
  Middle-clicking an open help button saves `true` and Radix closes the tooltip on pointerdown, but releasing the middle button produces `auxclick`, not `click` or `contextmenu`. The saved value survives, so the next assistive-technology click with `detail: 1` and no pointerdown incorrectly leaves the tooltip closed. Only save the snapshot for a primary-button press and clear it for other buttons.