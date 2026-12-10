web/src/app/RouteErrorBoundary.tsx:25 — minor — PageHead.tsx:37-42와 같은 document.title·meta description 쓰기 코드가 두 곳에 복제됨. PageHead에서 `applyHead(title, description)` 같은 함수를 export해 둘이 함께 쓰면 드리프트를 막을 수 있다 — 실패 시나리오: 나중에 PageHead가 og:title·og:description까지 갱신하도록 바뀌면 오류 화면은 이전 화면의 og 값을 그대로 남긴다

판정: approve 가능
