The token changes introduce measurable text-contrast regressions in existing links and enabled tab controls. These consumers need corresponding adjustments before the palette meets its stated accessibility target.

Full review comments:

- [P2] Preserve contrast for existing primary-colored links — web/src/index.css:75-76
  The existing 14px `text-primary` links in `LoginPage` and `ProblemSubmissionsPage` use this token directly on `bg-background`. Their contrast drops from 6.71:1 to 4.26:1 in light mode and from 7.84:1 to 4.12:1 in dark mode, below the documented 4.5:1 text target. The button-fill contrast calculation does not cover these consumers. Preserve an accessible link color in both themes, using a separate text token if the button fill must remain unchanged.

- [P2] Preserve contrast for enabled inactive tab labels — web/src/index.css:79-80
  In light mode, `TabsTrigger` renders unselected labels with `text-foreground/60` over `TabsList`'s `bg-muted`. With the new foreground and muted colors, this combination falls from 5.11:1 to 4.11:1. This affects enabled navigation tabs in the narrow-screen solve view and the admin problem editor, not disabled controls. Update the tab text styling alongside these tokens, for example to use opaque `text-muted-foreground`, so the existing components retain sufficient contrast.