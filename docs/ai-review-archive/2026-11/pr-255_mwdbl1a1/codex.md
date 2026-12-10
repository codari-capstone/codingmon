The shared Button loses its visible keyboard-focus indicator, introducing an application-wide accessibility regression. Tests could not be run because web dependencies are not installed.

Review comment:

- [P2] Restore a solid outline in the button's focused state — web/src/components/ui/button.tsx:9-9
  When keyboard users tab to a button, no focus indicator appears. Tailwind v4's `outline-none` sets `--tw-outline-style: none`, and `focus-visible:outline-2` uses that variable rather than restoring a solid style. Since this change also removes the previous focus ring, shared buttons—including dialog actions—have no visible keyboard-focus state. Add `focus-visible:outline-solid` or otherwise restore the outline style, and verify the computed appearance in a browser.