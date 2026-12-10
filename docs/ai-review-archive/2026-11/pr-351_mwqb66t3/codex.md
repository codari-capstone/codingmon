The initial centering handles direct navigation and viewport resizing, but it can miss a font-driven change to the active tab’s position. The new tests also do not verify that they measured the requested tab.

Full review comments:

- [P2] Observe sibling tab widths when recentering the active tab — web/src/features/mypage/MyNav.tsx:86-87
  The nav can keep the same width while a preceding tab grows. For example, if a Pretendard font subset loads for characters in an earlier label after `/me/withdraw` is centered, the withdrawal tab moves right without changing its own width. Neither observed element resizes, so the last tab can remain clipped. Observe all tab links, or an element whose width tracks the entire row, so this position change triggers `center()`.

- [P3] Verify the expected tab is active before measuring it — web/e2e/layout.spec.ts:294-297
  The helper measures whichever link has `aria-current="page"`; the expected path is used only in failure messages. A redirect from `/me/withdraw` to `/me`, for example, would let both tests pass by measuring the already-visible first tab. Pass the expected path separately and assert that the active link has that `href` before checking its bounds.