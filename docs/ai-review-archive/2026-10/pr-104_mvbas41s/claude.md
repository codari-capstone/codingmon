web/src/features/auth/EmailCodeStep.tsx:111 — minor — `clearForEmail`이 `emailError`는 지우지 않아 형식 오류 문구가 주소를 고치는 동안 남는다 — 실패 시나리오: 'codari.test' 입력 후 [인증번호 받기] → "이메일 형식이 올바르지 않아요" 표시 → 'a@codari.test'로 고쳐도 문구가 그대로 남아 다시 보내기 전까지 틀린 것처럼 보인다
web/src/features/auth/EmailCodeStep.tsx:49 — minor — 재발송 성공(`send.onSuccess`)이 `code`·`codeError`·`verify` 오류를 초기화하지 않아 이전 번호의 실패 문구가 새 번호 옆에 남는다 — 실패 시나리오: 틀린 번호로 "인증번호가 맞지 않아요"를 본 뒤 60초 후 [다시 받기] → 새 번호가 왔는데 옛 번호와 옛 오류 알림이 그대로 보인다
web/src/features/auth/SignupPage.tsx:126 — minor — EMAIL_TAKEN의 [로그인하러 가기] 링크가 `state.from`을 싣지 않아 이 PR이 의도한 원래 목적지 전달이 이 경로에서 끊긴다 (213줄 링크도 같다) — 실패 시나리오: /problems/42에서 로그인 화면으로 밀려난 사용자가 회원가입 → 이미 가입된 이메일 → [로그인하러 가기] → 로그인 성공 후 /problems/42가 아니라 /problems로 간다
web/src/api/client.ts:33 — minor — "provisionalApi는 /api/me·로그인·로그아웃에만 남아 있다"는 주석이 사실과 다르다. `features/problems/problemsQuery.ts`가 `/api/problems`·`/api/concept-tags`에 provisionalApi를 쓴다(같은 PR의 `fail.ts` 주석도 그렇게 적는다) — 실패 시나리오: COM-04 때 이 주석을 믿고 셋만 옮기면 problemsQuery가 임시 계약에 남는다
web/src/api/provisional.ts:6 — minor — "지금은 /api/me·로그인·로그아웃 셋만 쓴다"가 위와 같은 이유로 부정확하다 — 실패 시나리오: 같은 오해로 '사라지는 것' 삭제 시 problemsQuery 타입 오류가 예상 밖으로 터진다
판정: approve 가능
