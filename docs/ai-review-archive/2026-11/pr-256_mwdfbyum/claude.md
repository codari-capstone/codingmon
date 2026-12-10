검토할 코드는 모두 확인했습니다. 잠금 순서·날짜 경계·계약 일치 여부를 정리해 결과를 출력합니다.

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:138 — minor — `last_active_date`가 `today`보다 뒤인 경우(제출이 자정 직후 커밋되고 조회 트랜잭션의 `now()`는 자정 직전)를 "끊김"으로 보고 0을 돌려준다. `!last.isBefore(today.minusDays(1))`처럼 '어제 이후'로 비교하면 안전하다 — 실패 시나리오: 23:59:59.999에 streak 조회 트랜잭션이 BEGIN되어 `now()`가 D일인데, 첫 SELECT 스냅숏 전에 00:00:00.001 제출이 커밋돼 `last_active_date`=D+1·`streak_days`=N+1이 읽히면 `currentStreak`=0·`activeToday`=false인데 `week`의 D+1 칸은 true인 모순 응답이 나간다
api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:104 — minor — 날짜 경계(같은 날/어제/그 전) 분기와 잠금 순서에 대한 테스트가 없다. api/src/test에 streak·recordSubmission·lockForSubmission을 다루는 테스트가 전혀 없다 — 실패 시나리오: 이후 CASE 식의 `t.today - 1`이나 KST 변환이 잘못 바뀌어도 기존 통합 테스트(JudgeWorker·AiQuota)는 제출 저장만 확인하므로 연속 일수 회귀를 잡지 못한다

판정: approve 가능
