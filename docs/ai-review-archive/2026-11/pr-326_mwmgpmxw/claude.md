web/src/app/RootLayout.tsx:11 — minor — PageHead가 RootLayout 안에만 있어 루트 RouteErrorBoundary가 화면을 대체하면 언마운트된다. 이전 화면의 document.title·description은 그대로 남고 robots/canonical만 사라진다 — 실패 시나리오: /me(마이페이지 | Codingmon, noindex)에서 /problems 링크를 눌렀는데 배포 직후 청크 404로 오류 화면이 뜨면 탭 제목이 "마이페이지 | Codingmon"으로 남고 noindex도 벗겨진다
web/e2e/seo.spec.ts:40 — minor — 주석은 "로그인 화면으로 돌려보내져도 noindex가 아니다"라고 하지만 제목만 확인하고 meta[name="robots"] 개수 0은 단언하지 않는다 — 실패 시나리오: PageHead가 robots 메타를 교체 대신 누적하도록 회귀해 /me→/login 리다이렉트 뒤에도 noindex가 남아 있어도 이 테스트는 통과한다
판정: approve 가능
