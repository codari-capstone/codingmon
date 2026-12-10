docs/database-schema.md:69 — minor — `RESTRICT`는 지연 검사가 안 되므로 케이스 삭제 전에 `VALIDATION` 제출을 먼저 지워야 하는데 순서가 명시되지 않음 — 실패 시나리오: 같은 트랜잭션에서 `DELETE test_cases`를 먼저 실행하면 `submission_test_results`의 RESTRICT가 그 문장 끝에서 즉시 실패해 케이스 삭제가 막힘
docs/database-schema.md:73 — minor — 채점 진행 중(`QUEUED`/`RUNNING`)인 `VALIDATION` 제출이 있을 때 케이스·정답 코드 편집 처리 규칙이 없음 — 실패 시나리오: 관리자가 검증 중에 케이스를 수정해 `VALIDATION` 제출을 삭제하면 채점 처리기가 Judge0 결과를 받아 존재하지 않는 `submission_test_results` 행을 갱신하려다 실패하거나, 삭제 전 완료돼 옛 케이스 기준 `verified_at`이 채워짐
docs/database-tables.md:188 — minor — `attempt_count`·`solved`를 판정 완료 순서로 갱신하므로 "첫 정답까지의 제출 수" 정의(제출 순서) 및 "제출에서 다시 계산 가능"과 어긋남 — 실패 시나리오: 사용자가 A(오답)·B(정답)를 연달아 제출했는데 B가 먼저 `COMPLETED`되면 `attempt_count=1`로 확정되고 뒤늦게 끝난 A는 제외돼, 제출 기록으로 재계산한 값 2와 달라짐
docs/database-schema.md:31 — minor — access token 검증 시 요청마다 `users.token_version`을 조회해야 해 JWT 무상태 검증 이점이 사라짐(캐시 또는 refresh 시점 검사로 완화 여지) — 실패 시나리오: 모든 인증 API 호출마다 DB 왕복이 1회 추가돼 트래픽이 늘면 DB 부하가 요청 수에 비례해 증가
docs/database-schema.md:80 — minor — 로그인 실패 잠금 카운터를 비인증 입력(임의 이메일) 기준으로 API 메모리에 두면서 만료·상한 규칙이 없음 — 실패 시나리오: 공격자가 서로 다른 이메일 수백만 개로 로그인 실패 요청을 보내면 카운터 맵이 무한히 커져 API 프로세스 메모리가 고갈됨
api/src/main/resources/db/migration/V1__initial_schema.sql:141 — minor — `VALIDATION` 제출이 관리자 `user_id`에 묶여 `users` 삭제 시 함께 CASCADE되지만 `reference_solutions.verified_at`은 남음 — 실패 시나리오: 검증을 수행한 관리자가 탈퇴하면 ADM-05 케이스별 결과 표가 비는데 `verified_at`은 유지돼 ADM-06 공개 조건이 근거 없이 통과됨
docs/database-schema.md:32 — minor — 비밀번호 최대 길이를 64자에서 20자로 줄여 긴 패스프레이즈를 막음(bcrypt는 72바이트까지 처리하므로 기술적 제약 없음) — 실패 시나리오: 비밀번호 관리자가 생성한 24자 이상 비밀번호를 쓰는 사용자가 가입·재설정에서 거절돼 더 짧은 비밀번호를 쓰게 됨
판정: approve 가능
