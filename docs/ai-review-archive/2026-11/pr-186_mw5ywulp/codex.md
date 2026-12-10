The account details layout overflows mobile screens for valid long account values. Calendar invariant checks passed; the full frontend suite could not be run because dependencies are not installed.

Review comment:

- [P2] Allow account details to shrink and wrap on mobile — web/src/features/mypage/MyPage.tsx:39-41
  At a 320px viewport, a valid nickname such as `WWWWWWWWWWWWWWWW` makes this account panel overflow horizontally. The `<dl>` retains its automatic minimum width, the `1fr` column cannot shrink below its unbroken contents, and the adjacent avatar consumes another 80px including the gap. Long GitHub usernames have the same problem. Make the grid shrinkable and allow values to wrap, or stack the avatar above the details on narrow screens, consistent with [UX-05](docs/feature-spec.md#L134).