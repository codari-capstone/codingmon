contracts/openapi.yaml:527 — minor — `year` 파라미터와 400 응답이 명세에만 추가되고 API(`LearningStatsController.activity` → `UserActivityRepository.find`는 여전히 오늘 기준 364일 전~오늘)와 web(MSW 핸들러가 쿼리 무시, 화면 문구 '최근 1년') 후속 구현이 없어 병합 직후 명세와 동작이 어긋남. 저장소 절차(docs/collaboration.md 명세 변경 절차)상 예정된 상태이므로 후속 이슈 연결만 필요 — 실패 시나리오: 병합 후 api·web 후속 PR 전까지 `GET /api/users/me/activity?year=2025`를 보내면 명세의 400이 아니라 200으로 최근 365일 데이터가 오고, 화면은 '최근 1년' 문구로 연도별 데이터를 설명하게 됨

판정: approve 가능
