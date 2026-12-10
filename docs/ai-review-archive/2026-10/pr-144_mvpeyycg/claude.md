contracts/openapi.yaml:951 — major — 공개(publish)에 `VALIDATING` 거절 규칙이 없다. 수정은 409 `PROBLEM_VALIDATING`으로 막고 "검증이 끝나면 `DRAFT`로 돌아온다"고 정했는데, 공개는 최신 버전 상태를 보지 않고 조건만 검사한다 — 실패 시나리오: v2가 `VALIDATING`이고 5개 조건이 모두 충족된 상태에서 publish → v1 `RETIRED`, v2 `PUBLISHED`로 바뀜 → 검증이 끝나며 v2를 `DRAFT`로 되돌림 → 공개 버전이 없어져 사용자 상세·제출이 404가 됨.

contracts/openapi.yaml:869 — major — 제한이 같으면 태그 변경도 공개·지난 버전을 "그 자리에서" 고친다고 했는데, `learning_report_recommendations(problem_version_id, concept_tag_id)`가 `problem_version_tags`를 ON DELETE 없이 참조한다(V1__initial_schema.sql:266-267). 태그를 하나만 빼도 FK 위반이 나며 계약에 정의된 응답이 없다 — 실패 시나리오: 공개 v1 태그 [dp, greedy], 리포트가 v1·dp를 추천한 뒤 관리자가 태그를 [greedy]로 저장 → `problem_version_tags(v1, dp)` 삭제가 FK에 막혀 500. 409로 거절하거나 새 초안을 강제하는 규칙이 필요하다.

contracts/openapi.yaml:863 — major — 요약은 ADM-07을 구현한다고 하지만, 시간·메모리 제한이 같으면 공개 버전의 제목·지문·난이도·태그를 버전 없이 덮어쓰는 규칙은 feature-spec.md ADM-07("수정하면 새 버전으로 저장하고 이전 버전을 볼 수 있음")과 database-schema.md 48행("문제 내용과 태그는 버전 기준으로 보존")에 어긋나고, 두 문서는 이 PR에서 갱신되지 않았다 — 실패 시나리오: 관리자가 공개 문제의 지문 오류를 고쳐 저장 → 버전 목록에 새 버전이 없음 → 사용자가 이전 지문 기준 판정에 이의를 제기해도 제출 당시 지문을 볼 수 없음.

contracts/openapi.yaml:872 — minor — "동시에 고치면 나중에 저장한 쪽이 이긴다"는 새 초안 생성 경로에서 성립하지 않는다. `problem_versions`는 `UNIQUE (problem_id, version_no)`라 둘 다 "초안 없음"을 보고 v+1을 만들면 두 번째 INSERT가 유일 제약에 걸린다 — 실패 시나리오: 두 관리자가 v1만 있는 문제에서 각자 제한값을 바꿔 동시에 저장 → 둘 다 v2 INSERT → 두 번째는 유일 제약 위반으로 500. 잠금·재시도 규칙을 적거나 409를 정의해야 한다.

contracts/openapi.yaml:850 — minor — `versionNo` 경로 파라미터가 없는 다섯 경로(850, 930, 959, 987, 1017행)의 400 설명이 "`id`나 `versionNo`가 정수가 아님"으로 복사되어 있다 — 실패 시나리오: 생성된 API 문서를 읽는 프런트 개발자가 `GET /api/admin/problems/{id}`에 `versionNo` 파라미터가 있다고 오해한다.

판정: 수정 필요
