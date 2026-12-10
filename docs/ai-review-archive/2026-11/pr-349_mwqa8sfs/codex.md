The mobile navigation can hide the current page immediately after selection. The new overflow checks can also report success before all content appears or without using the intended font.

Full review comments:

- [P2] Keep the active My Page link visible after navigation — web/src/features/mypage/MyNav.tsx:71-71
  At 320px, scroll the menu to `회원 탈퇴` and select it. Each `/me/*` route mounts its own `MyLayout`, so the new navigation strip starts at `scrollLeft = 0` and the selected link is offscreen again. Direct entry to `/me/withdraw` has the same problem. On narrow screens, scroll the strip just enough to reveal its `aria-current="page"` link on mount without moving the document vertically.

- [P2] Wait for route content before measuring overflow — web/e2e/layout.spec.ts:257-258
  The absence of loading markers doesn't establish that the page is complete. On `/`, `ProblemPreview` returns `null` while it waits for the session and problem list; the hero already supplies an `h1`. If that request is slow, every assertion here can pass and the test can navigate away without ever measuring the problem cards. Wait for a positive ready condition on routes with unmarked asynchronous content, such as `#landing-problems` for the seeded landing page.

- [P3] Make the font used for layout checks deterministic — web/e2e/layout.spec.ts:265-265
  `document.fonts.ready` resolves when font loading finishes, including when it fails. If jsDelivr is blocked, these tests can pass using only the fallback font and miss overflow caused by Pretendard. Serve the pinned font from a test fixture and verify that the relevant face loaded before measuring; keep CDN-failure behavior in the existing separate test.