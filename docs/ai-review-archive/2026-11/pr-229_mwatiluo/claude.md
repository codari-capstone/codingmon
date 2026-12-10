contracts/openapi.yaml:769 — minor — 신고 생성에 횟수 제한이 없어 로그인한 누구나 1,000자 신고를 무제한으로 넣을 수 있다(인증번호 발송 등 다른 쓰기 API는 제한이 있음) — 실패 시나리오: 악의적 사용자가 스크립트로 분당 수천 건을 신고해 관리자 신고 목록·대시보드가 쓸모없어지고 테이블이 비대해진다
contracts/openapi.yaml:2059 — minor — 조건부 UPDATE가 `PROBLEM_DELETED` 전이만 막고, 2056행의 "problemId가 null이면 RECEIVED·IN_PROGRESS 불가" 규칙은 동시성 보장이 없다 — 실패 시나리오: RESOLVED 신고를 RECEIVED로 되돌리는 저장과 다른 관리자의 문제 삭제가 겹치면 상태만 검사하는 UPDATE가 통과해 problemId가 null인 RECEIVED 신고가 생기고, 스펙이 막으려던 "처리할 문제 없는 미처리 신고"가 처리 안 한 신고 수에 남는다
contracts/openapi.yaml:3080 — minor — 스키마 `maxLength: 1000`은 원문 기준인데 설명(770행)은 앞뒤 공백을 지운 뒤 길이로 판정한다고 해 검증 기준이 둘로 갈린다 — 실패 시나리오: 1,000자 본문 끝에 줄바꿈이 붙은 입력이 스키마 검증(원문 1,001자)에서는 400, 설명대로 구현한 서버에서는 204가 되어 클라이언트 사전 검증과 서버 판정이 어긋난다
판정: approve 가능
