The mobile navigation resets its horizontal position across routes, hiding the selected item. Tests could not be run because dependencies are not installed.

Review comment:

- [P2] Keep the selected mobile navigation item in view — web/src/features/mypage/MyNav.tsx:71-71
  At 360px, swipe to `회원 탈퇴` and select it: the destination route mounts a fresh `MyLayout`/`MyNav`, resetting this scroller to the left and leaving the selected link entirely offscreen. Opening `/me/withdraw` directly has the same problem. Preserve the strip’s position across navigation or scroll the active link into view on mount so the current-page indicator remains visible.