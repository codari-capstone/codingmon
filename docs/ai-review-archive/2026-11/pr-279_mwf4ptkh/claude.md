web/src/features/streak/streakQuery.ts:33 — minor — `enabled: false`여도 TanStack Query는 캐시된 `data`를 그대로 돌려주므로, 401로 `forgetSessionIfUnauthorized`가 ['me']만 null로 바꾼 뒤(['streak']는 남음) `guest`가 true인데 `streak`도 정의된 상태가 된다. 칩은 `guest`로 0을 쓰지만 StreakCard는 `streak?.week`로 달력을 그린다 — 실패 시나리오: 세션 만료로 제출이 401 → /login으로 갔다가 상단 메뉴 '문제'로 /problems에 오면, 헤더에 칩이 계속 마운트돼 있어 가비지 컬렉션도 안 된 이전 사용자의 week로 "0일째 · 로그인하고 문제를 제출하면…" 문구 아래에 제출함 체크 표시와 '오늘' 칸이 함께 그려진다. `streak: isAuthenticated ? data : undefined`로 두면 사라진다.

web/src/features/streak/Streak.test.tsx:120 — minor — 500 응답 케이스를 고정 50ms 대기 뒤 "링크가 없다"는 부정 단언으로만 검사해, 요청이 아직 끝나지 않았어도 통과한다(코드가 실패 시 0일을 그리도록 바뀌어도 느린 환경에서는 잡지 못함) — 실패 시나리오: CI가 느려 MSW 응답이 50ms 뒤에 오면 회귀가 있어도 테스트가 초록으로 지나간다. 핸들러를 `vi.fn`으로 감싸 `waitFor(() => expect(handler).toHaveBeenCalled())` 뒤에 단언하면 확정 시점을 잡을 수 있다.

web/src/features/streak/Streak.test.tsx:19 — minor — 목 사용자 객체에 `CurrentUser`에 없는 `githubLogin`을 두고 실제 필드(`loginMethod`·`githubUsername`·`avatarUrl`)는 빠져 있는데 `as ReturnType<…>` 단언이 이를 가린다(AppHeader.test의 `mockAuth` 모양과 다름) — 실패 시나리오: 훗날 StreakCard/Chip이 `user.loginMethod` 등을 읽게 되면 이 테스트만 undefined로 돌아 실제 화면과 다른 결과를 검증한다.

판정: approve 가능
