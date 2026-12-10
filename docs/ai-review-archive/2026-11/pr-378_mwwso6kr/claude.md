web/src/features/report/LearnNav.tsx:50 — minor — ResizeObserver 콜백이 transition을 끄지 않은 채 place(current)를 불러, 탭 폭이 바뀌는 순간(웹 글꼴 swap)에도 알약이 300ms 미끄러진다. 처음 들어온 화면(from 없음)은 움직이지 않아야 한다는 의도와 어긋나고, e2e '새로고침하면 다시 미끄러지지 않는다'(motion.spec.ts:140)는 layout.spec.ts:310처럼 fonts.ready를 기다리지 않아 글꼴이 500ms 안에 오면 transform transitionrun이 잡혀 흔들릴 수 있다 — 실패 시나리오: 캐시 없는 첫 방문에서 /me/badges를 열면 폴백 글꼴 기준으로 알약을 놓은 뒤 Pretendard(index.html, font-display: swap)가 도착해 '학습 리포트' 탭 폭이 바뀌고, 배지 탭 위의 알약이 옆으로 미끄러지며 폭도 애니메이션된다.

판정: approve 가능
