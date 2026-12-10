리뷰에 필요한 확인(잠금 순서, 테스트 유무, 스펙 일치)을 마쳤고 결과를 정리한다.

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:132 — minor — findStreak의 '오늘'은 DB 시계(clock_timestamp)인데 같은 파일 find(55행)의 '오늘'은 JVM 시계(LocalDate.now(KST))라 두 엔드포인트의 날짜 기준이 다르다 — 실패 시나리오: 앱 서버와 DB 시계가 KST 자정을 사이에 두고 어긋나면 같은 화면에서 잔디의 `to`와 연속 학습의 `today`가 하루 다르게 응답된다.
api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:141 — minor — activeToday·currentStreak는 users 칸(V7 이후 제출만 반영)에서, week는 submissions 전체에서 구해 출처가 다르고, openapi.yaml(540행)·feature-spec의 "기간 제한 없이 센다"와도 어긋난다(database-tables.md에만 V7 이전 제외를 적었다) — 실패 시나리오: V7 배포 당일 배포 전에 제출한 사용자는 `week`의 오늘 칸은 true인데 `activeToday`는 false, `currentStreak`는 0으로 받는다.
api/src/main/java/com/codingmon/api/submission/SubmissionController.java:52 — minor — 사용자 행 잠금(FOR NO KEY UPDATE)을 본문 검증·공개 버전 조회보다 먼저 걸어, 거절될 요청도 같은 사용자의 제출과 AI 한도 검사(AiReviewRepository.lockUser)를 줄 세운다. 잠금은 insertQueued 직전에만 필요하다 — 실패 시나리오: 같은 사용자가 거의 동시에 보낸 64KB 초과·없는 문제 요청이 400/404로 롤백될 때까지 정상 제출이 잠금에서 기다린다.
api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:107 — minor — 연속 일수 갱신(같은 날·어제·그 밖·NULL)과 조회(어제까지 유지·끊김)를 검증하는 테스트가 없다. POST /api/submissions를 부르는 기존 테스트(JudgeWorkerIntegrationTest, AiIsolationTest)도 streak 칸을 확인하지 않는다 — 실패 시나리오: CASE 분기나 `t.today - 1`이 잘못 바뀌어도 테스트가 통과한다.
판정: approve 가능
