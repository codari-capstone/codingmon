web/src/features/landing/LandingPage.tsx:645 — minor — 히어로의 '로그인' 링크가 `state={{ from }}`를 싣지 않아 로그인 뒤 safeRedirect 기본값 `/problems`로 가고, 같은 화면 상단 바의 로그인 버튼(AppHeader.tsx:144)은 `/`로 되돌아와 두 입구의 도착지가 다르다(COM-07 '원래 보던 페이지로 돌아감') — 실패 시나리오: 비로그인 사용자가 랜딩에서 히어로의 '로그인'을 눌러 로그인하면 문제 목록으로, 상단 바의 '로그인'을 눌러 로그인하면 랜딩으로 돌아와 같은 화면에서 동작이 갈린다
web/src/features/landing/LandingPage.test.tsx:224 — minor — 오류 분기 테스트가 앱 기본 `retry: 1`과 기본 retryDelay(1초)에 기대어 매번 1초 이상 기다린다. 테스트용 클라이언트에 `retry: false`를 주면 즉시 끝난다 — 실패 시나리오: 이 테스트 하나가 늘 1초 넘게 걸리고, 느린 CI에서 4초 제한에 가까워지면 간헐적으로 깨진다
판정: approve 가능
