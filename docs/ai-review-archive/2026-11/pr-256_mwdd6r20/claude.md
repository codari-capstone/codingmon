확인 완료. 발견 항목을 정리한다.

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:100 — minor — CASE가 `last_active_date > today`(미래 날짜)를 처리하지 않아 `else 1`로 떨어지며 연속 일수를 1로 되돌리고 `last_active_date`를 하루 뒤로 되감는다. 두 트랜잭션의 `now()`가 자정을 사이에 두고 다를 수 있는데, 먼저 시작한 쪽이 나중에 커밋하면 발생한다. `when last_active_date >= t.today then streak_days`와 `greatest(last_active_date, t.today)`로 막을 수 있다 — 실패 시나리오: N일 연속인 사용자가 23:59:59.9에 제출(A, today=D)하고 00:00:00.1에 다시 제출(B, today=D+1)했을 때 B가 먼저 커밋해 streak=N+1·last=D+1이 된 뒤 A가 재평가되어 streak=1·last=D로 덮어쓴다. 이후 D+1 조회·제출에서 N+1이 아니라 1·2로 보인다.

api/src/main/resources/db/migration/V7__user_streak.sql:8 — minor — 기존 제출을 `streak_days`·`last_active_date`에 채우지 않는데, `findStreak`의 `week`는 `submissions`에서 직접 세므로 배포 당일 응답이 스스로 모순된다(`activeToday=false`·`currentStreak=0`인데 `week[today].active=true`). openapi 2593의 `activeToday` 정의와 feature-spec 174의 "기간 제한 없이 센다"에 어긋나고, docs/database-tables.md:191의 "V7 전 제출은 세지 않는다"도 `week`에는 해당하지 않는다. 주석의 "테스트 계정뿐" 전제는 코드로 보장되지 않으므로 V7에서 `submissions`로 한 번 채우는 UPDATE를 두는 쪽이 안전하다 — 실패 시나리오: V7 배포 전 같은 날 제출한 회원이 카드에서 오늘 칸은 칠해졌는데 "0일째"·오늘 미제출로 표시된다.

api/src/main/java/com/codingmon/api/submission/SubmissionController.java:52 — minor — 연속 일수 갱신이 `insertQueued` 호출부가 아니라 컨트롤러에 있어, 이를 위해 `UserActivityRepository`를 public으로 열고 submission→learning 역방향 의존을 만들었다. SUBMIT 종류를 넣는 `SubmissionRepository.insertQueued` 안에서 `kind == SUBMIT`일 때 갱신하면 저장과 갱신이 한곳에 묶이고 클래스를 public으로 열 필요가 없다 — 실패 시나리오: 나중에 다른 경로(재제출·일괄 제출 등)가 `insertQueued`로 SUBMIT를 넣으면 잔디·`week`에는 그날이 찍히지만 `streak_days`는 오르지 않아 두 값이 어긋난다.

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:94 — minor — `recordSubmission`·`findStreak`·새 엔드포인트에 대한 테스트가 없다(api/src/test 어디에서도 streak·recordSubmission을 참조하지 않음). 오늘/어제/그 이전·null `last_active_date`·주 경계(일요일→월요일) 분기가 모두 수동 검증에 맡겨져 있다 — 실패 시나리오: CASE 분기나 `today.with(DayOfWeek.MONDAY)` 계산이 리팩터링으로 깨져도 CI가 잡지 못한다.

판정: approve 가능
