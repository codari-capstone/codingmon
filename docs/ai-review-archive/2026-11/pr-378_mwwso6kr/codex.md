The learning-tab indicator can still animate on reload when font metrics change, contrary to the behavior the patch explicitly tests. The admin link and AI loading skeleton changes appear correct.

Full review comments:

- [P2] Reposition the pill without animating layout changes — web/src/features/report/LearnNav.tsx:49-51
  On a direct visit or reload of `/me/badges`, the pill is initially placed correctly, but the `ResizeObserver` calls `place(current)` with transitions enabled. If the asynchronously loaded Pretendard font changes the report link’s width, the badges link moves immediately while the pill slides to catch up. This also makes the new reload test timing-dependent: it records that `transform` transition as a tab slide. Apply resize corrections without a transition, reserving animation for an actual tab switch.

- [P3] Verify the pill reaches the active tab with reduced motion — web/e2e/motion.spec.ts:129-131
  The reduced-motion test passes if the pill is hidden or remains on the report tab: neither case emits `transitionrun`, and `aria-current` belongs to the link, not the pill. Also call `expectPillOnBadges(page)` in this case so the test verifies that reduced motion makes the indicator snap to the selected tab rather than disappear or stay behind.