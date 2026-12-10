api/src/main/java/com/codingmon/api/auth/GitHubLoginController.java:50 — minor — 브라우저 이동(navigation)으로 들어오는 시작 엔드포인트가 미설정 시 ProblemDetail JSON 503을 그대로 돌려줘 사용자가 웹 화면이 아닌 원시 JSON 페이지에 멈춤. 다른 결과처럼 웹의 `/login/github?result=...`로 보내는 편이 일관됨 — 실패 시나리오: GITHUB_CLIENT_ID/SECRET이 비어 있는 환경에서 사용자가 'GitHub 로그인'을 누르면 `{"type":"about:blank","title":"Service Unavailable","status":503,...}` 페이지가 뜨고 웹 화면으로 돌아갈 방법이 없음.

api/src/main/java/com/codingmon/api/auth/GitHubLoginController.java:73 — minor — 인증 없이 호출되는 콜백이 요청마다 GitHub에 동기 HTTP 호출(토큰·프로필 각각 연결·읽기 5초)을 하는데 기존 AuthRateLimiter 같은 호출 제한이 없음 — 실패 시나리오: 공격자가 스크립트로 `GET /api/auth/github`에서 state 쿠키를 받은 뒤 임의 code로 콜백을 병렬 반복 호출하면 요청마다 서버 스레드가 GitHub 응답(최대 10초)까지 점유되어 다른 요청 처리가 지연됨.

api/src/main/java/com/codingmon/api/auth/GitHubLoginService.java:85 — minor — avatarUrl은 null을 걸러 넣지만 login은 그대로 넣음. `JwtClaimsSet.Builder.claim`은 null 값을 거부(Assert.notNull)하므로 login이 null이면 증명서 발급이 IllegalArgumentException으로 끝남 — 실패 시나리오: GitHub `/user` 응답에 `login`이 없거나 null이면 신규 가입자가 `result=signup` 대신 `result=error`로 보내져 가입을 못 함.

api/src/main/java/com/codingmon/api/auth/GitHubLoginService.java:70 — minor — 같은 증명서로 거의 동시에 두 번 가입 요청하면 둘 다 63행의 사전 조회를 통과하고, 두 번째는 oauth_accounts보다 users의 닉네임 유일 인덱스에 먼저 걸려 ALREADY_REGISTERED가 아닌 NICKNAME_TAKEN을 받음 — 실패 시나리오: 사용자가 가입 버튼을 두 번 누르면 계정은 이미 만들어졌는데 화면은 '이미 사용 중인 닉네임'이라며 재입력을 요구하고, 다른 닉네임으로 다시 보내야 비로소 ALREADY_REGISTERED가 남(쿠키도 성공 때만 지워져 그대로 남음).

api/src/main/java/com/codingmon/api/auth/GitHubLoginService.java:70 — minor — 닉네임 유일 인덱스 위반을 예외 메시지 문자열로 판별하는 코드가 AccountService.signUp(85행)과 그대로 중복됨. 공용 헬퍼로 빼면 인덱스 이름이 바뀔 때 한쪽만 고치는 실수를 막음 — 실패 시나리오: 인덱스 이름을 바꾸는 마이그레이션에서 AccountService만 수정하면 GitHub 가입의 닉네임 충돌이 ALREADY_REGISTERED로 잘못 보고되어 사용자가 닉네임을 바꿀 기회를 잃음.

판정: approve 가능
