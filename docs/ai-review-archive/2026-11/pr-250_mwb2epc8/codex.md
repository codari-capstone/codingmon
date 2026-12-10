The palette migration introduces a measurable accessibility regression in destructive-button hover states. The affected withdrawal controls no longer meet normal-text contrast requirements.

Review comment:

- [P2] Preserve text contrast in destructive-button hover states — web/src/index.css:163-166
  When hovering the account-withdrawal button in `AccountSettings.tsx`, `Button` combines `text-destructive-text` with `bg-destructive/20` (dark mode: `/30`). The new tokens reduce label contrast on cards to approximately 4.30:1 in light mode and 3.97:1 in dark mode, below the 4.5:1 requirement for these 14px labels; both combinations previously passed. Adjust the text colors or hover backgrounds together, including the withdrawal confirmation button.