api/src/main/resources/db/migration/V1__initial_schema.sql:199 — major — `UNIQUE (submission_id, review_type, prompt_version)`가 PENDING/FAILED 행까지 포함해 같은 제출의 재시도 INSERT를 막는다. 문서(database-schema.md:55)의 "오늘 만들어진 행 수로 한도 계산" 모델과도 충돌한다(재시도는 새 행을 못 만듦). `WHERE status = 'COMPLETED'` 부분 유일 인덱스로 바꾸거나 재시도를 UPDATE로 하는 규칙을 문서에 명시해야 한다 — 실패 시나리오: AI 호출이 FAILED(또는 앱 크래시로 PENDING 방치)로 끝난 뒤 사용자가 AI-02 "다시 시도"를 누르면 서비스가 같은 키로 INSERT → unique_violation 500. UPDATE로 우회하면 `created_at`이 원래 시각으로 남아 일일 20회 한도 계산에서 재호출이 빠진다.

api/src/main/resources/db/migration/V1__initial_schema.sql:237 — minor — `UNIQUE (user_id, report_date)`가 FAILED 행도 포함해 당일 리포트 재생성을 INSERT로는 못 한다. 재시도는 기존 행 UPDATE(상태·`generated_at` 갱신)로만 가능한데 문서에 그 규칙이 없다 — 실패 시나리오: AI 장애로 오늘 리포트가 FAILED → 사용자가 다시 [리포트 보기] → INSERT 시 unique_violation, 또는 UPDATE 없이 FAILED 행을 그대로 반환해 당일 리포트가 영구 실패로 남는다.

api/src/main/resources/db/migration/V1__initial_schema.sql:181 — minor — `test_cases` 참조 FK가 `ON DELETE CASCADE`라 테스트 케이스 하나를 지우면 과거 제출의 케이스별 판정 이력이 함께 삭제된다. PUBLISHED 버전의 케이스 삭제를 DB가 막지 않으므로 `ON DELETE RESTRICT`가 안전하다 — 실패 시나리오: 관리자가 ADM-04에서 공개 버전의 비공개 케이스 1개를 삭제 → 해당 버전의 모든 제출에서 그 케이스 결과 행이 조용히 사라져 HIST-02 제출 상세와 AI 분석 입력(공개 예제 결과)이 불완전해진다.

api/src/main/resources/db/migration/V1__initial_schema.sql:169 — minor — 케이스별 결과에 "채점 불가/건너뜀" 상태가 없어 `verdict IS NULL`이 "대기 중"과 "영구 실패"를 구분하지 못한다. 문서(database-schema.md:64)는 재시작 시 verdict가 빈 행의 토큰을 다시 조회한다고 하므로 상태 컬럼 또는 verdict 값 추가가 필요하다 — 실패 시나리오: Judge0가 한 케이스에 Internal Error를 돌려줘 제출은 JUDGE_ERROR로 끝났는데 결과 행은 verdict NULL로 남는다 → API 재시작마다 해당 토큰을 영원히 재조회한다.

api/src/main/resources/db/migration/V1__initial_schema.sql:167 — minor — FK 컬럼 인덱스 누락: `submission_test_results.test_case_id`(기존 유일 인덱스는 `submission_id` 선행), `learning_report_recommendations.problem_version_id`/`concept_tag_id`, `problem_version_tags.concept_tag_id`. PostgreSQL은 FK 참조 측 인덱스를 자동 생성하지 않는다 — 실패 시나리오: 문제 버전 삭제가 `test_cases` 연쇄 삭제로 이어지면 삭제되는 케이스마다 `submission_test_results` 전체 순차 스캔이 일어나고, 제출이 쌓일수록 삭제·태그 필터(LIST-03) 쿼리가 느려진다.

api/src/main/resources/db/migration/V1__initial_schema.sql:119 — minor — `UNIQUE (problem_version_id, ordinal)`이 지연 검사가 아니어서 케이스 순서 재배치 UPDATE가 중간 상태에서 실패한다. `DEFERRABLE INITIALLY IMMEDIATE`로 선언하면 트랜잭션 끝에서 검사한다 — 실패 시나리오: 관리자가 케이스 1과 2의 순서를 바꾸려고 `UPDATE ... SET ordinal=2 WHERE ordinal=1` 실행 → 즉시 unique_violation, 임시 번호를 거치는 3단계 UPDATE가 강제된다.

api/src/main/resources/db/migration/V1__initial_schema.sql:216 — minor — `solved`와 `first_solved_at` 사이 일관성 CHECK가 없다. 다른 테이블(`problem_versions`, `submissions`, `ai_reviews`)은 상태↔필수 컬럼 CHECK를 두는데 여기만 빠져 있다 — 실패 시나리오: 집계 로직 버그로 `solved = TRUE, first_solved_at = NULL` 행이 저장되면 리포트 통계가 "해결했지만 시각 없음" 상태를 그대로 계산해 REP-02 해결률과 첫 정답 시각이 어긋난다.

api/src/main/resources/db/migration/V1__initial_schema.sql:43 — minor — 보안: 문서(database-tables.md:45)대로 6자리 인증번호를 단순 해시로 저장하면 경우의 수가 10^6이라 해시가 유출되면 즉시 복원된다. 서버 비밀키를 쓰는 HMAC으로 저장하거나, 평문과 동일한 민감도로 취급해야 한다 — 실패 시나리오: DB 읽기 유출(백업 유출, SQL 인젝션)이 나면 공격자가 5분 유효 창 안의 모든 활성 인증번호를 밀리초 단위로 복원해 임의 이메일로 가입을 완료한다.

api/src/main/resources/db/migration/V1__initial_schema.sql:152 — minor — 단순화: `CHECK (col IS NULL OR col >= 0)` 형태 7곳(152, 153, 173, 174, 193, 194, 195행)에서 `IS NULL OR`는 불필요하다. CHECK는 NULL 평가 결과(UNKNOWN)를 통과시키므로 `CHECK (col >= 0)`과 동일하다 — 실패 시나리오: 동작 차이는 없으나 제약식이 길어져 이후 마이그레이션에서 의도를 오독할 여지가 있다.

판정: 수정 필요
