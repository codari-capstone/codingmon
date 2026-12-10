api/src/main/java/com/codingmon/api/submission/UserProblemStatsRepository.java:154 — minor — `.update()`가 돌려주는 갱신 행 수를 버려서, 호출 조건(SUBMIT·COMPLETED)이 맞지 않으면 예외·로그 없이 0행으로 조용히 끝난다 — 실패 시나리오: 채점 처리기(#71)가 `job_status`를 COMPLETED로 바꾸는 UPDATE보다 앞서 `recordJudged`를 부르면 `user_problem_stats` 행이 생기지 않고 아무 신호도 없어, 그 제출은 시도 횟수에서 빠지고 LIST-01 풀이 상태가 '안 품'으로 남는다

판정: approve 가능
