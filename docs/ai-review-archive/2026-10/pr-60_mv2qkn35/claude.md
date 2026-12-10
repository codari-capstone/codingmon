api/src/main/resources/db/migration/V1__initial_schema.sql:119 — minor — `UNIQUE (problem_version_id, ordinal)`이 DEFERRABLE이 아니어서 초안 버전에서 케이스 순번을 밀거나 맞바꾸는 단일 UPDATE가 행 처리 순서에 따라 중간 상태에서 유일 위반을 낸다(`DEFERRABLE INITIALLY IMMEDIATE` 권장) — 실패 시나리오: 케이스 1~5가 있는 초안에 3번 자리로 새 케이스를 끼워 넣으려고 `UPDATE test_cases SET ordinal = ordinal + 1 WHERE problem_version_id = ? AND ordinal >= 3`을 실행하면 3→4 갱신 시점에 기존 4와 충돌해 23505로 실패한다

api/src/main/resources/db/migration/V1__initial_schema.sql:180 — minor — `(test_case_id, problem_version_id)` 복합 FK의 참조 측에 test_case_id로 시작하는 인덱스가 없어(기존 인덱스는 submission_id·judge_token 선두) RESTRICT 검사가 매번 submission_test_results 전체를 순차 스캔한다 — 실패 시나리오: 결과 행이 수십만 건 쌓인 뒤 관리자가 초안 버전을 삭제하면 cascade로 지워지는 케이스마다 전체 스캔이 돌아 삭제가 수 초~수십 초 걸리고 그동안 행 잠금이 유지된다

api/src/main/resources/db/migration/V1__initial_schema.sql:32 — minor — `replaced_by_token_id` 자기참조에 `CHECK (replaced_by_token_id <> id)`가 없어 토큰이 자기 자신을 교체한 것으로 기록될 수 있다 — 실패 시나리오: 회전 로직 버그로 새 토큰 id 대신 기존 id를 넣어도 UNIQUE·FK를 모두 통과하고, 교체 체인을 따라가며 family를 폐기하는 로직이 같은 행을 무한히 돈다

api/src/main/resources/db/migration/V1__initial_schema.sql:51 — minor — 이메일·용도별 활성 토큰 1개를 부분 유일 인덱스로 강제하지만 문서(docs/database-schema.md:21)의 발송 흐름은 닉네임 충돌과 달리 유일 위반 처리 방법을 적지 않아 동시 발송 요청의 두 번째 INSERT가 그대로 예외가 된다 — 실패 시나리오: 사용자가 [인증번호 발송]을 더블클릭하면 두 요청이 모두 이전 행에 used_at을 채운 뒤 INSERT하고, 늦은 쪽이 23505로 500을 받아 화면에 발송 실패가 뜬다

docs/database-schema.md:21 — minor — 인증번호 발송 시 "이미 가입된 이메일이면 보내지 않고 안내"하고 로그인 시 "GitHub 가입 계정이면 GitHub 로그인 안내"(24행)하는 정책은 비인증 엔드포인트에서 가입 여부와 가입 방식을 그대로 노출한다 — 실패 시나리오: 공격자가 이메일 목록을 발송 API에 하나씩 넣어 응답 차이로 가입된 계정을 골라내며, 재발송 제한이 이메일 단위라 서로 다른 이메일을 훑는 것은 막히지 않는다

api/src/main/resources/db/migration/V1__initial_schema.sql:161 — minor — 문서(docs/database-schema.md:65)의 재시작 복구 조회(`job_status IN ('QUEUED','COMPILING','RUNNING')`)를 받쳐 줄 인덱스가 없고 `submissions_problem_user_idx`는 job_status가 세 번째 컬럼이라 쓰이지 않는다(부분 인덱스 `WHERE job_status IN (...)` 권장) — 실패 시나리오: 제출이 수십만 건 쌓인 뒤 API를 재시작할 때마다 submissions 전체를 순차 스캔하고, 같은 조건을 주기적으로 폴링하면 매번 반복된다

api/src/main/resources/db/migration/V1__initial_schema.sql:242 — minor — `learning_reports_user_generated_idx (user_id, generated_at DESC)`는 사용자당 하루 한 행이라 `UNIQUE (user_id, report_date)` 인덱스와 같은 순서를 내는 중복 인덱스다 — 실패 시나리오: 리포트 INSERT와 재시도 UPDATE마다 인덱스를 하나 더 갱신하지만 최신 리포트 조회는 report_date DESC로 이미 유일 인덱스를 탄다

docs/database-tables.md:211 — minor — 추천 행의 `problem_version_id`를 "사용자에게 연결할 문제 버전"으로 정의했지만 버전은 리포트 이후 RETIRED될 수 있어 링크 대상은 `problem_id`로 현재 PUBLISHED 버전을 찾아야 한다 — 실패 시나리오: 월요일 리포트가 v1을 추천하고 화요일 관리자가 v2를 게시하면, 사용자가 추천을 눌렀을 때 RETIRED된 v1 지문을 보거나 PUBLISHED만 서빙하는 API에서 404를 받는다

판정: approve 가능
