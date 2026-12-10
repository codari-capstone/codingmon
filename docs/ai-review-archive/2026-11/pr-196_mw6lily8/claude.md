web/src/mocks/handlers.ts:1534 — minor — 계약·schema.d.ts에 `SAME_PASSWORD`를 추가했지만 재설정 목 핸들러는 그 분기가 없다(변경 목 1125행은 `account.password`로 같은 검사를 함). — 실패 시나리오: 목 모드에서 현재 비밀번호(`Codari!test1`)로 재설정하면 서버와 달리 204가 와서 화면의 `SAME_PASSWORD` 문구 노출을 목·handlers.test로 확인할 수 없다.
web/src/features/auth/PasswordResetPage.tsx:46 — minor — 주석이 "토큰을 버리지 않는 규칙 오류"를 `INVALID_PASSWORD`·`PASSWORD_MISMATCH`로만 적어 새 계약(`SAME_PASSWORD`도 토큰을 쓰지 않음)과 어긋난다. 동작 자체는 `RESET_EXPIRED`만 분기하므로 맞다. — 실패 시나리오: 이후 수정자가 주석을 근거로 `SAME_PASSWORD`를 토큰 폐기 쪽으로 옮기면 사용자가 비밀번호만 고치면 되는데 이메일 인증부터 다시 하게 된다.
판정: approve 가능
