web/src/features/checkout/CheckoutPage.tsx:1470 — minor — 구독 캐시가 PRO인 채로 들어오면 staleTime 0 때문에 마운트 재조회 동안 `isFetching`이 true라 Navigate 대신 결제 폼이 한 번 그려진 뒤 마이페이지로 튄다 — 실패 시나리오: 요금제에서 구독(PRO)을 받아 둔 사용자가 주소창·뒤로가기로 /checkout에 오면 재조회가 끝날 때까지 결제 폼(버튼 비활성)이 보였다가 /me/subscription으로 넘어가 화면이 깜빡인다
web/Dockerfile:43 — minor — 같은 스테이지의 ARG는 RUN 환경 변수로 이미 노출되므로 `VITE_PORTONE_STORE_ID=$VITE_PORTONE_STORE_ID …` 접두는 중복이다 — 실패 시나리오: 동작 실패는 없지만 빌드 인자를 늘릴 때 ARG와 RUN 접두 두 곳을 같이 고쳐야 한다고 오해하게 만든다
판정: approve 가능
