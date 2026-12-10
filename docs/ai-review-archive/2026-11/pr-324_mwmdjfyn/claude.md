확인을 마쳤습니다. 결과를 정리합니다.

web/src/features/welcome/WelcomePage.tsx:77 — minor — `firstRender` ref로 첫 렌더 포커스를 막지만 StrictMode(main.tsx가 감쌈)는 효과를 마운트 시 두 번 돌리고 ref는 유지되므로 두 번째 실행에서 `heading.current?.focus()`가 호출돼 "첫 렌더는 건드리지 않는다"는 주석과 개발 환경 동작이 어긋남(같은 파일의 `started` ref 테스트가 ref 유지 사실을 증명함) — 실패 시나리오: 개발 서버에서 /welcome을 열면 로드 직후 h1로 포커스가 튀고 프로덕션에서는 튀지 않아 환경별 동작이 달라지며, 테스트는 단계 변경 후만 단언해 이를 잡지 못함
web/src/features/auth/LoginPage.tsx:44 — minor — `useAuth()`의 `user`(26행)를 새로 꺼내 쓰면서 `onSuccess: async (user)` 매개변수가 같은 이름으로 섀도잉됨. 둘 다 `afterLoginPath`에 들어가는 값이라 어느 쪽인지 읽기 어려움 — 실패 시나리오: 이후 onSuccess 안에서 캐시의 사용자를 쓰려는 수정이 변이 결과를 읽거나 그 반대가 되어도 타입 오류 없이 통과함
판정: approve 가능
