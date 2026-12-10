The changes introduce two accessibility contrast regressions in existing component states. The new contrast tests pass but omit both affected combinations.

Full review comments:

- [P2] Account for the muted backdrop of destructive buttons — web/src/components/ui/button.tsx:23-23
  In light mode, hovering the enabled withdrawal button in `WithdrawSection` composites `bg-destructive/15` over `AlertDialogFooter`'s `bg-muted`, not white. The label contrast becomes 4.28:1, down from 5.53:1 and below the 4.5:1 requirement for its small text. The new tests miss this because they composite every overlay over `--card`. Adjust the hover/text colors for the actual muted backdrop and cover that combination.

- [P2] Preserve contrast for dark-mode input focus indicators — web/src/index.css:153-153
  In dark mode, focusing the language-limit fields in `StatementTab` or test-case textareas in `TestCasesTab` now draws `UNDERLINE_FIELD`'s border and focus shadow using `--primary` (#3d63dd) against opaque `--muted` (#21263a). This gives only 2.87:1 contrast, below the required 3:1 for the focus indicator. The tests check `--ring`, but these controls use `--primary` instead. Use the contrasting ring token for these focus styles or adjust the colors, and test the actual muted-background combination.