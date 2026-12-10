contracts/openapi.yaml:2138 — minor — `keyword`가 숫자만일 때 int64 범위를 넘는 값(예: 20자리)의 `id` 매칭 규칙이 없음 — 실패 시나리오: `keyword=99999999999999999999`로 요청하면 숫자 파싱 실패를 어떻게 다룰지 계약이 없어 구현에 따라 500이 날 수 있다
contracts/openapi.yaml:190 — minor — 정지 계정 403이 로그인 잠금(`LOGIN_LOCKED`)·실패 횟수와 어떻게 상호작용하는지 정하지 않음(현재 `AccountService.login`은 잠금을 먼저 보고 비밀번호가 맞으면 실패 횟수를 초기화함) — 실패 시나리오: 5회 실패로 잠긴 정지 계정에 맞는 비밀번호로 로그인하면 429인지 403인지, 403이 실패 횟수를 초기화하는지 구현마다 달라진다
contracts/openapi.yaml:2232 — minor — 강제 탈퇴의 관리자 계정 거부 코드로 `ADMIN_CANNOT_BE_SUSPENDED`를 재사용해 기존 회원 탈퇴(466행)의 `ADMIN_CANNOT_WITHDRAW`와 이름이 어긋남 — 실패 시나리오: 화면이 코드별 문구를 매핑하면 탈퇴 버튼에서 "정지할 수 없음" 문구가 나온다
contracts/openapi.yaml:2267 — minor — 이미 정지된 회원에게 다른 `reason`으로 suspend를 보내면 사유를 버리고 204를 줌 — 실패 시나리오: 관리자가 사유를 고치려고 다시 정지를 누르면 성공으로 보이지만 저장된 사유는 바뀌지 않는다
contracts/openapi.yaml:357 — minor — 콜백 `result=suspended`를 추가했지만 web의 `GitHubCallbackPage.tsx:112`는 `success`·`signup` 외 모든 값을 일반 실패로 처리해 계약이 정한 "계정이 정지되었습니다" 문구가 나오지 않음(웹 구현 PR에서 처리 필요) — 실패 시나리오: 정지된 GitHub 회원이 로그인하면 "GitHub 로그인에 실패했어요. 다시 시도해 주세요"가 보인다
판정: approve 가능
