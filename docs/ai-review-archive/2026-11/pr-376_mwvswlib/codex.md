The mobile filter badge can report selections that do not affect results, and the existing narrow-screen test no longer verifies that users can access the filters. The new landing-page tagline is also out of sync with the browser title and share previews.

Full review comments:

- [P2] Count only filters that apply to the current user — web/src/features/problems/ProblemListPage.tsx:73-73
  A signed-out visitor opening `/problems?status=SOLVED` on mobile sees `필터 1`, even though the server ignores `status` and `ProblemFilters` hides the status checkboxes. Repeated values such as `?tag=dp&tag=dp` also count twice for one selected checkbox. Count distinct selections per group and include statuses only when authenticated, so the badge agrees with the controls and results.

- [P2] Update search and share previews with the new tagline — web/src/features/landing/LandingPage.tsx:342-342
  The landing page and footer now say `코딩 멘토`, but the browser tab, shared-link title and preview image still say `코딩 연습장`. Update the matching copy in `PageHead.tsx`, `web/index.html` (including structured data and image alt text), `web/public/site.webmanifest`, and `web/public/og.png` together. Otherwise sharing the updated page still publishes the old tagline.

- [P2] Exercise the filter toggle in the narrow-screen layout test — web/src/features/problems/ProblemListPage.tsx:218-218
  At 320px, `web/e2e/problems.spec.ts:95-110` now measures a `display: none` aside. Its bottom is zero, so the stacking assertion passes even if the button never opens the filters. Assert that the panel starts hidden, click the toggle, and assert it is visible before measuring its position. This preserves the existing layout check and catches an unusable mobile toggle.

- [P3] Base the filter breakpoint on the available content width — web/src/features/problems/ProblemListPage.tsx:193-193
  The media query measures the viewport, but the columns wrap based on the width available inside `AppShell`. For example, an 870px viewport with a 15px vertical scrollbar and 48px page padding leaves 807px for columns that need 816px. The sidebar therefore stacks above the table while the toggle is hidden, recreating the layout this change is meant to avoid. Use the same container-width condition for the trigger and the panel.

- [P3] Respect reduced motion on the filter chevron — web/src/features/problems/ProblemListPage.tsx:202-202
  The chevron still animates through 180 degrees when the user enables reduced motion in the app or OS. The button’s transition override does not apply to its child SVG. Add `motion-reduce:transition-none` to the icon, as the accordion chevron does, so its direction still indicates state without animating ([UX-08](docs/feature-spec.md#L145)).