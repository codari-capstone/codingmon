리뷰에 필요한 확인(라우터 구조, 버튼·아바타·CSS 토큰, 로그아웃 훅, e2e 기대값)은 마쳤고 결과를 정리합니다.

web/src/app/AppHeader.tsx:40 — minor — 메뉴 선택이 isLoading을 보지 않아 세션 확인 전에는 user가 null이라 학습자 메뉴 3개를 그렸다가 ADMIN 확인 뒤 관리자 메뉴 1개로 바뀐다 — 실패 시나리오: ADMIN이 /admin/problems/3을 새로고침하면 상단 메뉴가 '문제·제출 기록·내 학습'으로 떴다가 /api/users/me 응답 뒤 '문제' 하나로 줄어들며 깜빡인다 (우측 자리표시로 막으려던 것과 같은 종류의 흔들림)
web/src/app/AppHeader.tsx:93 — minor — 자리표시 폭 w-24(96px)는 사용자 메뉴 기준이라, 비로그인 상태로 확정될 때 들어오는 버튼 두 개(로그인 + 무료로 시작하기, px-[18px] 기준 약 200px 이상)와 차이가 이전(w-14 vs 로그인 버튼 55px)보다 훨씬 커졌다 — 실패 시나리오: 비로그인 사용자가 390px 폭에서 /problems를 열면 세션 확인 뒤 우측 그룹이 두 배 이상 넓어져 flex-wrap으로 nav가 둘째 줄로 내려가며 세로 레이아웃이 튄다
web/src/app/ForbiddenPage.tsx:11 — minor — '다른 계정으로 로그인'이 /login으로 보내면서 from을 싣지 않고, RequireAdmin의 Navigate도 state를 넘기지 않아 원래 가려던 관리자 주소가 사라진다 — 실패 시나리오: USER로 /admin/problems/7을 열어 403을 받고 '다른 계정으로 로그인'으로 ADMIN 계정에 들어가면 /problems로 떨어져 /admin/problems/7을 다시 직접 찾아가야 한다
판정: approve 가능
