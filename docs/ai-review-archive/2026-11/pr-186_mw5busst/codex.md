The new page misclassifies older submission history and can render overlapping month labels. The calendar issue was reproduced directly; the full frontend suite could not be run because dependencies are not installed.

Full review comments:

- [P2] Distinguish an empty activity year from no submission history — web/src/features/mypage/MyPage.tsx:184-187
  For a user whose submissions are all older than 365 days, `days` is empty even though `solvedCount` or `wrongCount` can be nonzero. This condition therefore displays “아직 제출한 문제가 없어요.” alongside existing problem totals. Use a period-specific message for an empty activity window, or distinguish it from the never-submitted state.

- [P3] Avoid labeling the starting month twice — web/src/features/mypage/grass.ts:63-65
  When the range starts before the month's first Sunday, both the partial first week and the following week receive the same month label. For example, `2025-11-01` through `2026-10-31` produces `11월` in both initial columns. Since the columns are only 14px apart and labels overflow, the labels overlap. Suppress the second label when that month was already labeled in the initial partial week.