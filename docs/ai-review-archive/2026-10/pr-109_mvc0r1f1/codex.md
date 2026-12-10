Mandatory pagination is not integrated with the existing frontend, leaving results beyond the first page without navigation. Backend tests could not be run because Java is unavailable.

Review comment:

- [P2] Wire pagination into the existing problem-list consumer — api/src/main/java/com/codingmon/api/problem/ProblemController.java:41-42
  When more than 20 published problems match, the existing frontend only displays the first 20: `problemListParams.ts::toQuery` never sends `page` or `size`, and `ProblemListPage.tsx` has no pagination controls. It displays `totalElements` but cannot request subsequent pages. Update the list query and UI alongside this mandatory pagination so users can browse all matching results.