The backend matches the revised API contract, but existing frontend consumers still interpret its response as a rolling year, producing misleading activity summaries. Runtime tests could not be run because Java is unavailable.

Review comment:

- [P2] Migrate activity consumers with the default date-range change — api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:76-77
  After a KST year rollover, an account that submitted yesterday in December now receives empty `days` and `totalActiveDays=0` through the unchanged `activityQuery()`, which omits `year`. However, `MyPage.tsx` still describes these values as the recent 12 months and displays “no submission days in the last year”; `MyWithdrawPage.tsx` similarly misrepresents the count. The profile also lacks a year selector to retrieve the excluded activity. Update these consumers alongside the API change so calendar-year results are not presented as rolling-year statistics.