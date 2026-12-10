확인을 마쳤고, 결과를 정리하고 있습니다.

api/src/main/java/com/codingmon/api/auth/GitHubClient.java:25 — major — `RestClient.create()`는 Boot가 설정한 빌더를 거치지 않고 JDK HttpClient를 기본값(연결·읽기 타임아웃 없음)으로 쓴다. 메일(SMTP)에는 5초 타임아웃을 두면서 GitHub 호출에는 제한이 없다 — 실패 시나리오: GitHub 토큰/유저 API가 응답을 지연하면 콜백을 처리하는 Tomcat 스레드가 무기한 묶이고, 동시 로그인 요청이 쌓이면 스레드 풀이 고갈돼 다른 API까지 응답하지 못한다.
api/src/main/java/com/codingmon/api/auth/GitHubLoginController.java:49 — minor — `/api/auth/github`는 브라우저가 직접 이동하는 주소인데 미설정 시 503 Problem JSON을 그대로 반환한다. 콜백처럼 `web("error")`로 리다이렉트하는 편이 일관된다 — 실패 시나리오: GITHUB_CLIENT_ID가 비어 있는 환경에서 사용자가 GitHub 로그인 버튼을 누르면 로그인 화면 대신 원시 JSON 페이지가 뜨고 웹이 오류를 처리할 수 없다.
api/src/main/java/com/codingmon/api/auth/GitHubLoginService.java:69 — minor — `DataIntegrityViolationException` 메시지에서 `users_nickname_lower_idx`를 찾는 로직이 `AccountService.signUp`과 중복된다. 공용 헬퍼로 빼면 인덱스 이름이 바뀔 때 한 곳만 고치면 된다 — 실패 시나리오: 마이그레이션에서 인덱스 이름을 바꾸면 두 곳 중 하나만 수정돼 GitHub 가입의 닉네임 충돌이 NICKNAME_TAKEN 대신 ALREADY_REGISTERED로 잘못 안내된다.
판정: 수정 필요
