The patch introduces narrow-screen navigation overflow, loses signup return destinations, and incorrectly infers safe back navigation from location keys. Tests could not be run because web dependencies are not installed.

Full review comments:

- [P2] Keep the four-link navigation within narrow viewports — web/src/app/AppHeader.tsx:73-73
  When an ADMIN visits a learner page such as `/problems` at 320px, the navigation contains four links. The added horizontal padding makes their combined minimum width exceed the 272px available inside the header. Because the navigation does not wrap, the outer `flex-wrap` only moves the entire oversized row, leaving the administrator link overflowing horizontally. Allow wrapping or reduce padding at narrow widths, and cover the ADMIN state in the responsive tests.

- [P2] Preserve the return destination on the signup link — web/src/app/AppHeader.tsx:136-138
  If a visitor reaches `/login` from `/problems/42` and chooses the new header signup button, this link discards the saved return destination. `SignupPage` forwards only `location.state.from` to the subsequent login screen, so successful authentication now falls back to `/problems` instead of the requested problem. The existing signup link inside `LoginPage` preserves this flow. Pass the saved destination, or the current pathname and search when outside authentication screens, through this link too.

- [P2] Check in-app history instead of the location key — web/src/app/NotFoundPage.tsx:10-11
  A non-default location key does not establish that an earlier in-app entry exists: replacement navigation also generates a key. For example, `GitHubCallbackPage` restores the saved destination with `replace: true`; if that destination is a missing route and the previous document is GitHub's authorization page, this condition exposes a back button that leaves the application. Track actual in-app history availability and cover replacement of the initial entry, rather than treating every generated key as evidence of a safe back destination.