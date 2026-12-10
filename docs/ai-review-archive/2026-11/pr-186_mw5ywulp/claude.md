contracts/openapi.yaml:1672 — minor — `email`·`loginMethod`·`githubUsername`을 required로 올렸지만 현재 서버(api/src/main/java/com/codingmon/api/user/UserController.java의 `CurrentUser` record)는 id·nickname·role·avatarUrl만 돌려준다. 생성 타입이 non-optional이 되어 MyPage 밖에서 가드 없이 `user.loginMethod`를 쓰는 코드가 타입 검사를 통과한다 — 실패 시나리오: #185 배포 전 다른 화면이 `user.loginMethod === 'GITHUB'`로 분기하면 실제 값이 undefined라 항상 EMAIL 쪽으로 동작하고, 컴파일·테스트(목은 세 필드를 준다)로는 잡히지 않는다

web/src/features/mypage/MyPage.test.tsx:93 — minor — '최근 1년' 테스트가 `renderMyPage` 헬퍼를 두고 server.use·QueryClient·MemoryRouter·render를 통째로 다시 적는다. 헬퍼가 `UserActivity` 오버라이드를 받으면 한 줄로 끝난다 — 실패 시나리오: 렌더 방식(라우트·프로바이더)이 바뀌면 두 곳을 고쳐야 하고 한쪽만 고치면 이 테스트만 다른 조건으로 돈다

판정: approve 가능
