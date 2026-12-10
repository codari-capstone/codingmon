확인을 마쳤습니다. 결과를 정리합니다.

api/src/main/java/com/codingmon/api/user/UserRepository.java:41 — minor — 이미 `welcomeSeen = true`인 행에도 매번 UPDATE를 실행해 행 잠금과 새 튜플 쓰기가 발생함. `where u.id = :id and u.welcomeSeen = false`로 조건을 좁히면 재방문 시 쓰기가 생략됨 (`/welcome`은 언제든 다시 들어갈 수 있다고 feature-spec.md:244에 명시) — 실패 시나리오: 사용자가 제출 직후(JudgeRepository/AuthTokenService가 `findForUpdateById`로 users 행을 잠근 상태) `/welcome`을 다시 열면 POST가 불필요하게 잠금 해제를 기다리고, 반복 방문마다 users 테이블에 dead tuple이 쌓임

판정: approve 가능
