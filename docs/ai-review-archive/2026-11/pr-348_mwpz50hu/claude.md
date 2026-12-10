확인을 마쳤고 결과를 정리합니다.

web/e2e/layout.spec.ts:198 — minor — 로그인 학습자 테스트가 사용자 메뉴 버튼만 기다리고 잰다. 연속 학습 칩은 별도 요청(/api/users/me/streak, useStreak는 isAuthenticated 뒤에 enabled)이라 그 시점엔 62px 자리표시(StreakChip.tsx:19)일 수 있어, 실제 칩(아이콘+‘3일’, 약 70px 이상)이 들어온 뒤의 폭을 검증하지 못한다. 주석이 말하는 "학습자: 칩·아바타" 폭을 지키려면 `getByRole('link', { name: /연속 학습 중/ })`가 보일 때까지 기다린 뒤 재야 한다 — 실패 시나리오: 칩이 자리표시보다 몇 px 넓어져 320px에서 버튼 묶음이 셋째 줄로 내려가는 회귀가 생겨도, 테스트가 칩 응답 전에 측정해 통과한다

web/src/app/AppHeader.tsx:140 — minor — ThemeToggle을 숨기려고 `display: contents` span으로 감싸 조건부 클래스를 거는 우회다. ThemeToggle(Button은 className을 받음)에 className prop을 열어 `max-sm:hidden`을 직접 주면 래퍼와 contents 트릭이 필요 없다 — 실패 시나리오: 기능 오류는 없고 단순화 여지다. 나중에 ThemeToggle 쪽에서 자체 래퍼나 margin을 두면 contents span과 겹쳐 레이아웃 의도가 두 곳에 흩어진다

판정: approve 가능
