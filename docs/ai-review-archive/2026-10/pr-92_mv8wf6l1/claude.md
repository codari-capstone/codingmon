api/src/main/java/com/codingmon/api/auth/SecurityConfig.java:32 — major — `/api/auth/**`를 permitAll로 열어도 oauth2ResourceServer의 BearerTokenAuthenticationFilter는 `Authorization: Bearer` 헤더가 있으면 무조건 검증하고 실패 시 authenticationEntryPoint로 401을 보내 컨트롤러에 도달하지 못한다. 명세상 refresh는 access token이 만료·무효가 된 직후 호출되므로, 공통 인터셉터로 헤더를 붙이는 클라이언트는 갱신이 불가능하다(`/api/auth/**`를 별도 SecurityFilterChain으로 분리하거나 BearerTokenResolver에서 해당 경로를 제외해야 함) — 실패 시나리오: access token 만료 → 클라이언트가 만료 토큰 헤더와 유효한 refresh_token 쿠키를 함께 `POST /api/auth/refresh` → 필터가 만료 JWT로 401 반환 → 프런트는 "갱신도 401"로 보고 로그인 화면으로 보냄, 유효한 refresh token은 쓰이지 못함

api/src/main/java/com/codingmon/api/auth/AuthTokenService.java:69 — minor — 10초 유예 안의 재사용은 묶음을 폐기하지 않는데, 명세의 "쿠키는 이미 새 값" 전제는 같은 브라우저의 탭 경쟁에서만 성립한다. 탈취자가 먼저 갱신한 경우 정당한 사용자 브라우저의 쿠키는 여전히 옛 토큰이며, 재시도도 옛 토큰으로 가므로 탐지가 두 번 다 유예에 걸린다. 묶음에 절대 만료가 없어(갱신마다 7일 연장) 탈취자 묶음은 비밀번호 재설정 전까지 계속 유효하다 — 실패 시나리오: 탈취자가 T0으로 t에 갱신(T1 획득) → 사용자 탭이 t+5s에 T0 전송 → 401(유예) → 즉시 T0으로 재시도 → 401(유예) → 사용자는 로그인 화면으로, 탈취자의 T1 묶음은 폐기되지 않고 무기한 갱신 가능

contracts/openapi.yaml:29 — minor — "401이면 한 번 다시 시도" 규칙은 탭 2개까지만 성립한다. 유예 창의 401은 "다른 탭이 이겼음"과 "정말 무효"를 구분하지 않으므로 세 탭 이상이 동시에 갱신하면 두 번 연속 진 탭이 정상 로그인 상태에서 로그인 화면으로 간다 — 실패 시나리오: 브라우저 재시작으로 탭 3개가 동시에 복원 → 모두 T0으로 refresh → 탭1 성공(T0→T1), 탭2·3 401 → 둘 다 T1로 재시도 → 탭2 성공(T1→T2), 탭3 401 → 탭3은 재시도 소진으로 로그인 화면 이동, 실제 세션은 유효

api/src/main/java/com/codingmon/api/auth/JwtConfig.java:50 — minor — DelegatingOAuth2TokenValidator는 모든 검증기를 끝까지 실행해 오류를 모으므로, 타임스탬프 검증(만료)에 이미 실패한 토큰에도 tokenVersion 검증기가 users PK 조회를 실행한다. 만료 토큰 요청마다 불필요한 DB 왕복이 생긴다(기본 검증 성공 시에만 DB 검증기를 호출하도록 합성하면 제거 가능) — 실패 시나리오: access token 만료 후 프런트가 갱신 전 보내는 요청마다, 또는 만료 토큰을 반복 전송하는 클라이언트의 요청마다 거절될 토큰을 위해 users 테이블 조회가 1회씩 발생

판정: 수정 필요
