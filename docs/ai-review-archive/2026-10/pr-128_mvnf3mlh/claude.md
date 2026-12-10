web/src/api/refresh.ts:72 — minor — `navigator.locks`가 없으면(비보안 컨텍스트: `http://`로 띄운 LAN·스테이징) 같은 탭 안의 동시 401도 묶이지 않아 두 번째 갱신이 이미 회전된 쿠키를 재사용한다. 탭 간은 포기해도 같은 탭은 in-flight Promise 하나로 묶을 수 있다 — 실패 시나리오: `http://192.168.x.x:5173`에서 토큰 만료 후 보호 화면의 쿼리 둘이 동시에 401 → 둘 다 `current === used`로 refresh 전송 → 두 번째가 낡은 쿠키로 401 → 그 쿼리는 원래 401을 받아 `forgetSessionIfUnauthorized`로 로그인 화면에 밀려난다.

web/src/api/client.ts:95 — minor — 갱신 실패 시 원래 401을 그대로 돌려주는데, `/api/problems`·`/api/concept-tags`처럼 비로그인도 허용되는 경로(`security: [{}, bearerAuth]`)는 토큰을 떼고 다시 보내면 200인 요청이다. 토큰은 지워 두고(refresh.ts:65) 응답만 401이라 화면이 오류로 끝난다 — 실패 시나리오: refresh 쿠키가 만료된(7일 방치, 또는 다른 탭의 비밀번호 재설정으로 전체 폐기) 탭에서 목록 필터를 바꾸면 401 → 갱신 401 → `problemListQuery`가 `fail` → ErrorState '다시 시도'가 뜨고 헤더는 로그인 상태로 남는다.

web/src/features/auth/authQuery.ts:55 — minor — 주석은 "반쪽 세션을 남기지 않는다"지만 로그인 응답이 이미 심은 refresh 쿠키는 그대로 남는다. 토큰만 지우면 다음 401에서 자동 갱신으로 되살아난다 — 실패 시나리오: 로그인 200 → `/api/users/me` 500 → 화면은 로그인 실패 문구, 사용자가 `/problems`로 이동하면 me 401 → 갱신 200 → 실패했다고 본 로그인이 로그인 상태로 나타난다.

web/src/mocks/handlers.test.ts:224 — minor — 바로 위 테스트에만 refresh를 401로 막아 두고 이 테스트는 막지 않았다. 토큰이 null이라 미들웨어가 `refreshAccessToken(null)`로 기본 refresh 핸들러를 부른다 — 실패 시나리오: 셔플·순서 변경으로 로그아웃 없이 끝나는 'ADMIN 계정' 테스트가 먼저 돌아 쿠키 `refresh_token=2`가 항아리에 남으면, 401 → 갱신 200(관리자 토큰) → 재시도 200으로 단언이 깨지고, `setAccessToken`된 토큰이 이 파일의 뒤 테스트로 샌다.

web/src/api/client.ts:66 — minor — `id` 키 Map·두 군데 `delete`·테스트 전용 `pendingRequestCount`는 `onResponse`/`onError`가 받는 `request`가 `onRequest`가 돌려준 같은 객체라는 점을 쓰면 `WeakMap<Request, {clone, token}>`으로 전부 없어진다(수동 정리 불필요, 누수 테스트 2개도 불필요) — 실패 시나리오: 해당 없음, 단순화 여지.

판정: approve 가능
