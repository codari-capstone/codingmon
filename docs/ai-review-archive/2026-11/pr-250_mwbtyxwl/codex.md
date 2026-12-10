The new empty-cell color introduces a dark-mode activity-heatmap readability regression. All 99 configured contrast calculations pass, but they do not cover adjacent heatmap levels; the full suite could not be run because dependencies are unavailable.

Review comment:

- [P2] Keep empty and active heatmap cells distinct in dark mode — web/src/features/mypage/MyPage.tsx:110-110
  In dark mode, `bg-border` is `#2a3049`, while `bg-primary/25` over the activity card produces approximately `#212d58`. These zero- and one-submission levels have only about 1.02:1 contrast, with the empty level actually slightly brighter, making them difficult to distinguish in the 11px heatmap cells. Use a theme-specific empty color or adjust the active-color steps, and test adjacent heatmap levels rather than only their contrast against the card.