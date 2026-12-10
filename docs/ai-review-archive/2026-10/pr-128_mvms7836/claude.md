web/src/api/client.ts:74 — minor — fetch가 던지면(네트워크 오류) onResponse가 불리지 않아 pending에 넣은 Request 사본이 지워지지 않는다(onError 미들웨어 없음) — 실패 시나리오: 오프라인 상태에서 제출(최대 512KB 본문)을 여러 번 다시 누르면 실패마다 사본이 Map에 쌓여 새로고침 전까지 회수되지 않는다
web/src/api/client.ts:73 — minor — /api/auth/login·logout에도 메모리의(만료 가능한) Bearer를 붙여 보낸다. SecurityConfig의 Bearer 필터는 permitAll 경로에서도 무효 토큰을 401로 막는다 — 실패 시나리오: 30분 넘게 쉬다 로그아웃을 누르면 logout 401 → refresh → logout 재시도로 3왕복이 된다; 로그인 요청은 NO_REFRESH라 만료 토큰이 남아 있으면 올바른 비밀번호도 "로그인 실패"로 보인다
web/src/api/refresh.ts:464 — minor — 재확인이 "호출 시점 토큰(before)"과 비교해서, 401이 늦게 도착한 요청은 이미 갱신된 토큰을 들고도 다시 갱신한다. 실패(null) 결과도 공유되지 않아 null→null인 대기자는 각자 다시 요청한다 — 실패 시나리오: 만료 토큰으로 동시에 나간 요청 중 느린 쪽의 401이 앞선 갱신 완료 후 도착하면 갱신 POST가 한 번 더 나가 refresh 쿠키가 불필요하게 두 번 회전한다; 세션이 끝난 뒤 401이 N개면 갱신 실패 요청도 N번 나간다
web/src/api/refresh.ts:467 — minor — 갱신 실패 시 현재 토큰을 다시 확인하지 않고 null로 덮어쓴다(요청 중 다른 경로가 심은 유효 토큰도 지움) — 실패 시나리오: Web Locks 없는 브라우저(Safari<15.4)에서 401 둘이 동시에 갱신하면 두 번째가 재사용 유예 401을 받아 첫 번째가 받은 새 토큰을 null로 지우고, 그 401이 forgetSessionIfUnauthorized로 가 로그인 화면으로 밀린다; 비로그인 /me의 갱신이 떠 있는 동안 로그인이 끝나면 로그인 토큰이 지워져 다음 요청이 갱신을 한 번 더 한다
web/src/mocks/handlers.test.ts:131 — minor — resetSessions는 issued만 비우고 MSW 쿠키 항아리는 그대로라 "토큰이 없으면 401" 테스트는 앞서 로그인한 테스트가 없다는 순서에 의존한다 — 실패 시나리오: 로그인하는 테스트 뒤로 순서가 바뀌면 토큰 없는 /api/users/me가 미들웨어 갱신(남은 refresh 쿠키)으로 200이 되어 실패한다
web/src/mocks/handlers.ts:4 — minor — 목(mocks)이 features/auth/authQuery의 수동 LoginRequest 타입을 import한다(계층 역전). 계약에서 paths['/api/auth/login']['post']['requestBody']로 뽑을 수 있다 — 실패 시나리오: 계약의 로그인 본문 필드가 바뀌어도 수동 타입과 목은 컴파일 오류 없이 어긋난다
web/src/api/types.ts:30 — minor — AccessTokenResponse export가 어디서도 쓰이지 않는다 — 실패 시나리오: 해당 없음(죽은 코드)
web/src/api/fail.ts:8 — minor — "authQuery.ts에 같은 코드가 한 벌 더 있다"는 주석이 이 PR로 거짓이 되었는데 갱신하지 않았다 — 실패 시나리오: 다음 사람이 없는 중복을 찾느라 시간을 쓴다
contracts/auth-proposal.md:162 — minor — 6절이 "목은 codari_session 쿠키 세션을 구현하고 갱신 핸들러가 없다"고 적어 두었는데 이 PR로 목이 계약 모델로 바뀌어 문서가 반대 사실을 말한다 — 실패 시나리오: 문서를 믿고 목에 쿠키 세션 가정으로 테스트를 짜면 401만 받는다
판정: approve 가능
