api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:150 — major — 같은 refresh 쿠키로 동시에 들어온 정상 갱신 요청을 탈취로 오판해 묶음 전체를 폐기한다 (PESSIMISTIC_WRITE 잠금 때문에 두 번째 요청은 첫 요청 커밋 후 replaced 상태의 행을 읽는다). 주석에서 인지하고 있으나 유예 없이 병합하면 COM-04(로그인 유지)가 흔한 사용 패턴에서 깨진다 — 실패 시나리오: 브라우저가 앱 탭 3개를 세션 복원하거나, 갱신 응답이 네트워크에서 유실돼 브라우저가 옛 쿠키를 다시 보내면, 첫 요청만 성공하고 나머지는 revokeFamily를 실행해 방금 발급한 토큰까지 폐기 → 사용자가 복원할 때마다 로그아웃된다

api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:153 — minor — revokeFamily의 UPDATE는 READ COMMITTED 스냅샷(문장 시작 시점) 기준이라, 같은 묶음에서 동시에 진행 중인 갱신이 삽입한 새 토큰 행을 보지 못해 폐기에서 빠진다 — 실패 시나리오: 공격자가 최신 토큰 B로 갱신하는 동안(B 행 잠금 보유) 피해자가 옛 토큰 A를 보내 재사용 감지 → UPDATE가 B 잠금 대기 → 공격자 커밋(B 폐기, C 삽입) → 재평가 시 B는 이미 revoked라 건너뛰고 C는 스냅샷에 없어 그대로 유효 → 탈취된 세션이 살아남는다

api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:186 — minor — 갱신할 때마다 refresh_tokens 행을 새로 삽입하지만 만료·폐기된 행을 지우는 코드가 diff와 저장소 어디에도 없어 테이블이 무한히 커진다 — 실패 시나리오: 활성 세션 하나가 30분마다 갱신하면 하루 약 48행이 쌓이고, 7일 만료 후에도 남아 수개월 뒤 token_hash 유니크 인덱스와 family_id 인덱스가 불필요하게 비대해져 갱신·폐기 쿼리와 백업 비용이 늘어난다

판정: 수정 필요
