api/src/main/java/com/codingmon/api/problem/ProblemRepository.java:33 — minor — HTTP 응답 형식(ProblemSummary·Page)과 Jackson 직렬화 규칙(@JsonInclude)이 저장소 클래스 안에 있어 DB 접근 계층이 API 계약을 정의함 — 실패 시나리오: 다른 기능(예: 리포트 추천 목록)이 ProblemRepository.ProblemSummary를 재사용하면 비로그인 시 solveStatus를 생략하는 API 전용 규칙이 그 응답에도 그대로 적용된다
api/src/main/java/com/codingmon/api/problem/ProblemRepository.java:58 — minor — 동적 SQL 조합(키워드 escape, 난이도·태그·상태 필터, 정렬, 페이지)과 빈 파라미터 처리에 대한 테스트가 없음(테스트는 contextLoads 하나뿐) — 실패 시나리오: 컬럼명 변경이나 `?difficulty=` 같은 빈 값 처리의 회귀가 CI에서 잡히지 않고 운영에서 500 또는 잘못된 목록으로 드러난다
판정: approve 가능
