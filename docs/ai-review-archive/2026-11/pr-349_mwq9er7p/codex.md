The mobile menu can hide the selected destination immediately after navigation. The new layout checks can also pass against a login or error screen instead of the route they claim to cover.

Full review comments:

- [P2] Confirm the intended page loaded before measuring its width — web/e2e/layout.spec.ts:257-260
  If session refresh fails, `RequireAuth` redirects each protected URL to `/login`. The login page has an `h1` and none of the excluded markers, so the learner and admin sweeps can pass while measuring only the login form. A failed `/problems/1` request can pass the same way because `SolvePage` renders `ErrorState` with an `h1`, not `ExceptionPage`. Pair each path with a locator unique to its successfully loaded content and wait for that locator before measuring.

- [P2] Keep the current My Page tab visible on narrow screens — web/src/features/mypage/MyNav.tsx:68-72
  At 360px, the withdrawal link sits beyond the right edge of the new scrollable menu. Each settings route mounts its own `MyLayout`, so even after a user scrolls right and selects that link, the replacement nav starts at the left and its current-page indicator is offscreen. The same happens on a direct visit to `/me/withdraw`. On mount or route change, scroll the nav horizontally just enough to reveal the link with `aria-current="page"`, without moving document scroll or focus.

- [P3] Wait for font layout before sampling the document width — web/e2e/layout.spec.ts:262-265
  The app loads Pretendard from a CDN with `font-display: swap`. A newly rendered route can have a visible heading and no skeletons while its glyphs still use fallback metrics. Since the test samples the width once and immediately navigates away, it can miss overflow introduced by the font swap or report overflow that disappears after it. Await `document.fonts.ready` after the page content is present and before reading the widths.