상태 확인을 마쳤다. 발견 사항을 정리한다.

web/src/features/mypage/AccountSettings.tsx:82 — major — 입력 중 `save.reset()`을 isPending 가드 없이 부른다. SignupPage(84~86행)는 "진행 중이면 reset하지 않는다"고 명시한 반면 여기는 그 가드가 없어, 저장 요청이 떠 있는 동안 타이핑하면 `save.isPending`이 false가 되어 [저장]·[중복 확인](busy)이 다시 켜진다. 반면 useMutation 옵션의 onSuccess는 관찰자와 무관하게 실행되어 `check.change('')`로 입력을 지운다 — 실패 시나리오: 'alice'가 'Alice'를 저장(PATCH 진행 중) → 바로 'ALICE'로 고침 → caseOnly라 [저장]이 켜져 두 번째 PATCH 전송 → 첫 응답의 onSuccess가 입력칸을 비우고, 두 응답이 순서대로 ['me']를 덮어써 화면이 두 번 바뀐다.
web/src/features/mypage/AccountSettings.tsx:41 — minor — `useNicknameCheck(inputRef)`에 onChecked를 넘기지 않아 409 뒤 다시 [중복 확인]을 해도 `save.isError` 문구가 남는다(save.reset은 입력을 바꿀 때만) — 실패 시나리오: 저장 시 409 → 같은 값으로 [중복 확인] 클릭 → 가용이면 "쓸 수 있어요"와 "이미 사용 중인 닉네임이에요"(role=alert)가 동시에 보이고, 불가면 같은 문구의 alert가 두 개 겹친다.
web/src/features/mypage/AccountSettings.tsx:158 — minor — 비밀번호 변경 성공에서 `endSession()` 대신 `setAccessToken(null)`만 불러 세대(generation)가 오르지 않고 다른 탭에 알리지 않는다(logoutRequest는 endSession을 쓴다) — 실패 시나리오: 변경 응답 직전 갱신 요청이 떠 있었다면 늦게 도착한 refresh 응답이 `getGeneration() !== startedAt` 검사를 통과해 (서버에서 이미 무효인) 토큰을 다시 심고, 로그인 화면의 /api/users/me가 그 토큰으로 401→refresh 실패를 한 번 더 돈다. 다른 탭은 다음 요청까지 로그인 상태로 그려진다.
web/src/features/mypage/AccountSettings.tsx:261 — minor — 탈퇴 성공도 같은 이유로 `endSession()`을 쓰지 않는다 — 실패 시나리오: 공용 PC에서 탈퇴한 뒤 열려 있던 다른 탭이 BroadcastChannel 알림을 받지 못해 다음 API 호출까지 탈퇴한 사용자의 메뉴를 그대로 보여 준다.
web/src/mocks/handlers.ts:1070 — minor — 주석은 "발급 기록을 지워 refresh도 막는다"고 하지만 refresh 핸들러(1274행)는 `issued.get(id) ?? 1`로 기록이 없어도 발급한다. 목이 '모든 기기 로그아웃'을 흉내 내지 못하는데 주석이 반대로 적혀 있다 — 실패 시나리오: 비밀번호 변경 후 쿠키를 직접 들고 POST /api/auth/refresh를 보내는 테스트를 쓰면 주석과 달리 200이 돌아온다.
web/src/mocks/handlers.ts:1032 — minor — PATCH·PUT 목 핸들러가 모듈 전역 `mockAccounts`의 nickname·password를 바꾸는데 test/setup.ts·resetSessions 어디에도 되돌리는 코드가 없다(issued·githubRegistered는 reset 함수가 있다) — 실패 시나리오: 기본 핸들러로 닉네임이나 비밀번호를 바꾸는 테스트가 하나라도 생기면 같은 워커의 이후 테스트에서 'user@codari.test'/'Codari!test1' 로그인이 401로 실패하거나 닉네임 단언이 어긋난다.

판정: 수정 필요
