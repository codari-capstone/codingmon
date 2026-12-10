The new components introduce inaccessible row navigation and broken layout for standalone anchor cards. Tests could not be run because frontend dependencies, including Vitest, are not installed.

Full review comments:

- [P2] Make clickable table rows keyboard-accessible — web/src/components/ui/data-table.tsx:66-69
  When `onRowClick` is supplied with plain-text cells, as in the new test, the only activation path is a click on a non-focusable `<tr>`. Tab skips the rows and Enter cannot invoke the callback, leaving keyboard-only users unable to perform row navigation. Provide a focusable link/button within a cell or equivalent keyboard activation and visible focus support, and test that interaction.

- [P2] Give anchor cards an explicit display mode — web/src/components/ui/card.tsx:34-37
  When `as="a"` is used outside a flex/grid parent, the card remains an inline anchor because no display utility is supplied. Its background and border can fragment across wrapped lines, vertical padding does not reserve layout space, and the hover translation cannot move a non-replaced inline element. Add a block-level or inline-block display so the supported link variant forms a proper card box.

- [P3] Transition the translate property used by Tailwind 4 — web/src/components/ui/card.tsx:41-41
  For interactive block-level cards, `hover:-translate-y-1` changes the individual CSS `translate` property in Tailwind 4, but the transition list includes only `transform`. Consequently, the card jumps immediately while its shadow animates, despite `duration-200`. Include `translate` in the transition list, as the existing Button component does.