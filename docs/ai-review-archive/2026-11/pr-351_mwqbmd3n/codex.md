The patch centers the current tab on direct navigation, but its resize handling can undo the browser’s scrolling for keyboard focus and hide the link the user is navigating.

Review comment:

- [P2] Keep the focused menu link visible when recentering after resize — web/src/features/mypage/MyNav.tsx:80-81
  On a narrow `/me` page, tab to `회원 탈퇴` without activating it, then resize the viewport slightly. The browser scrolls the focused link into view, but the resize callback scrolls back to the current-page link, leaving keyboard focus on a clipped or offscreen control. A late font load can trigger the same behavior. When a menu link has focus, keep that link visible on resize; otherwise center the current-page link as intended.