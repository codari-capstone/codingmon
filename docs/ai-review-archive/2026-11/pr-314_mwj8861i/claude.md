리뷰에 필요한 코드(서버 컨트롤러·계약·Modal·RadioGroup·목 헬퍼·라우터 가드)를 모두 확인했고, 결과를 정리합니다.

web/src/features/solve/ReportProblem.tsx:366 — minor — 보내는 중에도 취소·X·Esc로 닫을 수 있는데, 닫힌 뒤 요청이 실패하면 어떤 알림도 없고 오류는 다시 열어야만 보인다 — 실패 시나리오: 사용자가 [신고 보내기]를 누르고 바로 Esc로 닫음 → 서버가 404 PROBLEM_NOT_FOUND 또는 5xx를 돌려줌 → 화면에 아무 표시가 없어 사용자는 신고가 접수된 줄 알고 떠남(다시 [문제 신고]를 눌러야 role=alert 문구가 보임)

판정: approve 가능
