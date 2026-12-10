The centering calculation works at navigation time, but an orientation change can leave the selected tab offscreen on the same route. The new test also measures before the tab labels are guaranteed to have their final widths.

Full review comments:

- [P2] Recheck the active tab when the navigation width changes — web/src/features/mypage/MyNav.tsx:79-80
  Open `/me/withdraw` in landscape while all tabs fit, then rotate to a 360px portrait viewport. The effect returns before scrolling in landscape, and rotation does not change `pathname`, so the withdrawal tab stays clipped until the user scrolls manually. Recheck visibility when the nav resizes, and add a test that narrows the viewport without navigating.

- [P3] Measure tab visibility after the web font settles — web/e2e/layout.spec.ts:301-303
  `toBeVisible()` can succeed while the tab labels still use the fallback font. Pretendard loads asynchronously and can change the labels’ widths, so these assertions can pass before the final layout clips the last tab. Await `document.fonts.ready` after the active link appears and before measuring, as `expectNoPageScroll` already does in this file.