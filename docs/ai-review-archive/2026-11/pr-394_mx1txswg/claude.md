api/src/main/java/com/codingmon/api/ai/LearningReportController.java:48 — minor — 새 엔드포인트(GET /learning-reports, GET /learning-report?date=)에 통합 테스트가 없다. 기존 LearningReportControllerTest는 다른 경로(404·FAILED 전환·지난 리포트 등)를 모두 검증하는데, 목록의 포함 규칙(최신 날짜는 상태 무관 포함·이전 날짜는 COMPLETED만), 날짜 조회 404, 잘못된 날짜 형식 400 어느 것도 검증하지 않는다 — 실패 시나리오: 이후 누군가 findList의 `or r.report_date = (select max…)` 조건을 정리하다 지우면 만드는 중인 오늘 리포트가 선택 상자에서 사라지는데 CI가 통과한다

판정: approve 가능
