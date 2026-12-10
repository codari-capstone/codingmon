The shared CSS utility changes the pricing table’s dark-mode background, and the new regression tests can pass while checking loading or 404 screens. Playwright could not be run because dependencies are unavailable in the read-only environment.

Full review comments:

- [P2] Preserve the background color in the scroll-fade utility — web/src/index.css:160-164
  On `/pricing` in dark mode, this `background` shorthand resets `background-color` to transparent, overriding the comparison container’s `bg-card`. Its center consequently shows the darker page background while the edge-cover gradients remain card-colored, producing visible strips even without overflow. Use background longhands so adding scroll indicators preserves the existing surface color.

- [P2] Wait for loaded content before measuring page width — web/e2e/layout.spec.ts:255-257
  On cold navigation, `SolvePage` and `SubmissionResultPage` explicitly render an `<h1>` alongside `LoadingState`; several list pages likewise render their headings before fetching data. This assertion can therefore succeed while the content whose overflow matters is still absent, and the loop immediately navigates away. Wait for a page-specific loaded-content marker before measuring each page.

- [P2] Visit the actual administrator problem-list route — web/e2e/layout.spec.ts:244-244
  `router.tsx` mounts `AdminProblemListPage` at `/admin`, not `/admin/problems`. The supplied URL reaches `NotFoundPage`, whose heading satisfies the helper and whose width can pass without ever rendering the problem table. Replace this entry with `/admin` so the regression test exercises the intended screen.