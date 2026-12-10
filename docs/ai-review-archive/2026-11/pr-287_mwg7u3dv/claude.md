Confirmed all needed context; writing findings now.

api/src/main/java/com/codingmon/api/badge/BadgeRepository.java:95 — minor — FIRST_TRY·NO_HINT·RETRY가 제출 순서가 아니라 판정 확정 순서로 세는 `attempt_count`에 기대어, 느린 오답이 채점 중일 때 뒤에 낸 정답이 먼저 끝나면 시도 1회로 본다(JudgeRepository "ponytail" 주석, SLOTS=2 확인) — 실패 시나리오: 보통 문제에 TLE 코드를 내고 채점 중에 고친 코드를 다시 제출, 두 번째가 먼저 ACCEPTED로 끝나 attempt_count=1 → 두 번 제출했는데 "한 번에 맞힘" 지급, 이후 TLE 제출은 `where not solved`로 세지 않아 바로잡히지 않음
api/src/main/java/com/codingmon/api/badge/BadgeRepository.java:103 — minor — 개수 기준 배지(MEDIUM_SOLVER·INTERMEDIATE·MASTER)를 사용자 단위 직렬화 없이 READ COMMITTED에서 평가해, 같은 사용자의 첫 정답 두 건이 동시에 `complete`되면 서로의 미커밋 행을 못 봐 둘 다 지급하지 않음(제출 경로의 `lockForSubmission` 같은 잠금이 채점 경로에는 없음) — 실패 시나리오: 남은 미해결 공개 문제 2개를 연달아 제출해 두 슬롯에서 거의 동시에 COMPLETED → 양쪽 `solvedAllPublished`가 false → 더 이상 첫 정답 이벤트가 없어 새 문제가 공개·해결될 때까지 MASTER를 영영 못 받음
api/src/main/java/com/codingmon/api/badge/BadgeRepository.java:137 — minor — `solvedAllPublished`가 공개 중인 문제가 0개면 `not exists`가 공허하게 참이 되어 MASTER를 줌 — 실패 시나리오: 공개 문제가 1개뿐인 상태에서 사용자가 제출, 채점 중에 관리자가 그 문제를 unpublish(RETIRED), 채점이 ACCEPTED로 끝나면 첫 정답 경로에서 MASTER 지급
판정: approve 가능
