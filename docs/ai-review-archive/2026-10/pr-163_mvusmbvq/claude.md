Confirmed no global Jackson null-exclusion and that the integration test already exercises the package-private transactional path; finalizing the review.

api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:678 — minor — 공개 조건 SOLUTIONS_VERIFIED가 verified_at 기준이라 이 PR 이전에 공개된 버전(정답 코드·verified_at 없음)은 비공개 뒤 다시 공개할 수 없고, validate()는 RETIRED에 NOT_DRAFT를 돌려줘 정답 코드를 PUT해 새 초안을 만드는 우회만 남는다 — 실패 시나리오: 기존 공개 문제를 unpublish → publish 호출 시 409 PUBLISH_CONDITIONS_NOT_MET(SOLUTIONS_VERIFIED), validate 호출 시 409 NOT_DRAFT로 같은 버전은 영구히 재공개 불가
api/src/main/java/com/codingmon/api/problem/AdminProblemRepository.java:265 — minor — RowMapper가 null을 돌려주며 외부 Map을 채우는 부작용용 .list() 호출은 null 리스트를 만들어 버리는 우회 방식이다. ResultSetExtractor나 행 레코드를 받아 접는 쪽이 의도가 드러난다 — 실패 시나리오: 동작 오류는 없으나 후속 수정자가 .list() 결과를 사용하려다 null 요소를 받는다
api/src/main/java/com/codingmon/api/problem/SolutionValidationRepository.java:22 — minor — 검증 시작·완료·채점 불가 시 VALIDATING 해제, verified_at 설정, 두 언어 동시 완료 잠금 순서 등 핵심 흐름에 대한 테스트가 전혀 없다(api/src/test에 VALIDATION·reference_solution·verified_at 참조 없음) — 실패 시나리오: recordJudged의 not exists 조건이나 for update of p가 회귀로 깨져도 CI가 잡지 못해 버전이 VALIDATING에 갇히는 문제가 운영에서 발견된다
판정: approve 가능
