The split-query error handling can leave the activity screen unable to recover through retry, and the new test depends on the execution year. Calendar helper checks passed; the full frontend suite could not run because dependencies are not installed.

Full review comments:

- [P2] Retry the current-year query when its error is displayed — web/src/features/mypage/MyPage.tsx:197-198
  If the current-year query fails during a reconnect while a past year is selected, `current.error` replaces the activity section with an error screen, but its retry button only calls `picked.refetch()`. Even after that request succeeds, the current-year error remains, so the screen cannot recover through its retry button. Retry both queries or specifically the query responsible for the displayed error.

- [P3] Pin the fixture clock in the year-switching test — web/src/features/mypage/MyPage.test.tsx:247-247
  When this test runs in 2028, its handler's `activityFor(1, Date.now(), 2028)` produces activity rather than the zero days asserted here. For example, January 1 produces one active day, so the test fails despite correct application behavior. Pass a fixed timestamp to the fixtures or derive the expected count from the response instead of assuming 2028 is empty.