api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:104 — major — 연속 일수 갱신(같은 날·어제·그 밖 세 갈래)과 findStreak의 끊김 판정·이번 주 달력·자정 전후 순서 보장을 검증하는 테스트가 없다. 저장소에는 실제 PostgreSQL로 도는 통합 테스트(AiQuotaIntegrationTest)가 이미 있어 같은 방식으로 붙일 수 있다 — 실패 시나리오: 이후 누군가 `t.today - 1` 비교나 `today.minusDays(1).equals(last)`를 바꿔도 CI가 잡지 못해, 어제까지 이어진 사용자가 오늘 제출 전 0일째로 보이는 회귀가 배포된다

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:129 — minor — findStreak는 DB 시계(clock_timestamp)로 오늘을 정하지만 같은 클래스의 find(54행)는 JVM 시계(LocalDate.now(KST))를 쓴다. 103행 주석은 잔디와 같은 날을 본다고 하지만 두 API의 시계가 다르다 — 실패 시나리오: API 서버와 DB 서버 시계가 몇 초 어긋난 상태에서 KST 자정 직후 화면이 두 API를 함께 부르면 잔디의 `to`는 어제, 연속 학습의 `today`는 오늘(또는 반대)이 되어 오늘 칸 표시가 서로 맞지 않는다

api/src/main/java/com/codingmon/api/learning/UserActivityRepository.java:95 — minor — lockForSubmission·recordSubmission은 호출자의 트랜잭션 안에서만 의미가 있는 public 메서드인데, 같은 저장소의 동일 패턴(UserProblemStatsRepository.recordJudged)과 달리 `@Transactional(propagation = MANDATORY)` 보호가 없다 — 실패 시나리오: 트랜잭션 없는 호출자가 두 메서드를 부르면 잠금이 문장 단위로 바로 풀리고 갱신이 따로 커밋돼, 주석이 약속한 제출 날짜 순서 갱신이 소리 없이 깨진다

api/src/main/java/com/codingmon/api/submission/SubmissionController.java:52 — minor — 사용자 행 잠금을 요청 검증(빈 코드·64KB·문제 조회·언어 지원)보다 먼저 잡아, 400·404로 끝나는 요청도 같은 사용자의 유효한 제출·AI 한도 검사·토큰 갱신을 줄 세운다. 잠금은 insertQueued 직전에만 필요하다 — 실패 시나리오: 같은 사용자가 탭 두 개에서 동시에 제출할 때 한쪽이 존재하지 않는 problemId로 보내면, 그 요청이 problem_versions 조회를 마치고 롤백될 때까지 다른 탭의 정상 제출이 기다린다

판정: 수정 필요
