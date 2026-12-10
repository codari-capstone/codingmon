Mandatory pagination leaves the existing problem-list screen unable to browse beyond its first page. Backend tests could not be run because Java and PostgreSQL are unavailable in the environment.

Review comment:

- [P2] Connect the list screen to pagination before enforcing the limit — api/src/main/java/com/codingmon/api/problem/ProblemController.java:41-42
  When more than 20 published problems match, the existing screen shows only the first 20 with no way to advance. `problemListParams.ts` neither parses nor sends `page`, and `ProblemListPage.tsx` renders `content` without pagination controls, so even adding `?page=1` to the browser URL does not help. Wire pagination through the frontend alongside this limit, or preserve compatibility until that integration is ready.