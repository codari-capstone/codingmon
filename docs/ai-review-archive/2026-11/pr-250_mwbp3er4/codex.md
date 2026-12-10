The palette update introduces an accessibility regression in existing destructive-button hover states. The web test suite could not be run because dependencies are not installed.

Review comment:

- [P2] Preserve destructive-button contrast in hover states — web/src/index.css:163-166
  When hovering the withdrawal buttons in `WithdrawSection`, the unchanged destructive variant in `components/ui/button.tsx` combines these new colors with translucent backgrounds. Contrast drops to 4.30:1 in light mode and 3.97:1 in dark mode, below the 4.5:1 minimum for their 14px labels; both combinations passed previously. Adjust the destructive text colors or hover backgrounds and verify both themes.