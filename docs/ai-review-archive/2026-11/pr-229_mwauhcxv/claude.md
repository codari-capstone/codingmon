진행 상황: diff와 기존 계약·백엔드 코드 대조를 마쳤고, 결과를 정리합니다.

contracts/openapi.yaml:769 — minor — 신고 생성에 "횟수 제한은 없다"로 못 박아 로그인 사용자의 무제한 생성을 허용함(같은 저장소의 인증·AI 요청은 AuthRateLimiter·AiQuota로 제한함) — 실패 시나리오: 로그인한 사용자 한 명이 스크립트로 POST /api/problems/{id}/reports를 수천 번 보내면 처리 안 한 신고 수와 관리자 목록이 쓸모없어지고 DB가 무한히 늘어남
contracts/openapi.yaml:1489 — minor — "신고는 지우지 않고 남긴다"는 FK를 ON DELETE SET NULL로 두거나 삭제 전에 UPDATE해야 성립하지만, 기존 `REFERENCES problems(id)` FK는 모두 ON DELETE 없음이고 현재 delete()는 모든 FK 위반을 PROBLEM_IN_USE로 바꿈(AdminProblemController.java:163). docs/database-tables.md에 신고 테이블 정의도 없음 — 실패 시나리오: 구현자가 기존 패턴대로 `problem_id REFERENCES problems(id)`만 추가하면 신고가 한 건이라도 있는 문제 삭제가 409 PROBLEM_IN_USE로 막혀 계약과 어긋남
contracts/openapi.yaml:2097 — minor — `adminMemo` 키 누락(400)과 null(메모 비움, 204)을 구분하라고 규정하지만 기존 백엔드는 Jackson 레코드(ProblemInput)로 키 누락을 null과 구분하지 않으며, 계약 스스로 화면이 늘 두 칸을 보낸다고 하므로 구분의 이득이 없음 — 실패 시나리오: 백엔드는 키 누락을 null로 받아 메모를 비우고 204를 주는데 MSW 목은 계약대로 400을 주어 목과 실서버 동작이 갈림
판정: approve 가능
