Checked the remaining context (StrictMode in main.tsx, test setup, e2e build mode). Writing up the results now.

web/src/features/badges/BadgeCelebrator.tsx:71 — major — `alive` ref를 cleanup에서만 false로 놓고 effect 본문에서 true로 되돌리지 않는다. main.tsx가 `<StrictMode>`로 감싸므로 개발 모드에서는 마운트 직후 setup→cleanup→setup이 돌아 `alive.current`가 영구히 false가 되고, `fetchMyBadges().then`이 항상 `if (!alive.current) return`에서 빠져 배지가 큐에 들어가지 않으며 거부 경로의 `forgetSessionIfUnauthorized`도 호출되지 않는다. 단위 테스트는 StrictMode 없이 돌고 e2e는 prod 빌드(`vite build --mode mock`)라 둘 다 잡지 못한다 — 실패 시나리오: `npm run dev:mock`에서 제출 → 채점 완료 → 축하 전 배지가 있어도 창이 영영 뜨지 않고, 배지 조회가 401이어도 로그인 화면으로 보내지 않는다. effect 본문에서 `alive.current = true`로 되돌리면 된다.
web/src/features/badges/badgeQuery.ts:23 — minor — `fetchMyBadges`가 queryFn의 `signal`을 `api.GET`에 넘기지 않아 `cancelQueries`가 TanStack 쪽 결과만 버리고 실제 HTTP 요청은 끊지 못한다(analysisQuery.ts의 #272 처리와 다름) — 실패 시나리오: 배지 화면 첫 조회가 느린 중 채점이 끝나 축하 창이 `cancelQueries`를 불러도 옛 요청은 서버까지 완주하고, 응답은 버려지므로 화면은 맞지만 요청 한 번이 낭비된다.
판정: 수정 필요
