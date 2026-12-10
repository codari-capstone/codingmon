The new alignment test can fail on a correctly positioned pill. The pill also replays stale animations on history restoration and disappears on case variants that the router accepts.

Full review comments:

- [P2] Allow subpixel rounding in the pill alignment test — web/e2e/motion.spec.ts:110-113
  `LearnNav` positions the pill using `offsetLeft` and `offsetWidth`, which return whole CSS pixels, while Playwright’s `boundingBox()` preserves fractional values. With fractional font metrics, position and width can each differ by 0.3px after the animation settles. Their sum rounds to 1, so polling times out even though the pill is aligned. Require both boxes to exist and check each difference against a one-pixel tolerance.

- [P3] Replay the pill animation only on an actual tab switch — web/src/features/report/LearnNav.tsx:67-67
  `learnTabFrom` is stored on the destination history entry. After clicking Report → Badges, refreshing Badges or returning to it with Back from another page still animates the pill from Report, even though the user did not just leave that tab. Keep the origin transient, or keep `LearnNav` mounted in a shared route layout so the pill moves only when the active tab changes.

- [P3] Position the pill using the link React Router marks active — web/src/features/report/LearnNav.tsx:33-34
  The exact pathname comparison disagrees with `NavLink`’s default case-insensitive matching. Opening `/me/Badges`, for example, renders the badges page and marks its link `aria-current="page"`, but this lookup finds no link, so the pill never gets a width. Select `a[aria-current="page"]` for the current position rather than matching the URL a second time.