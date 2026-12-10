web/src/components/SlidingPill.tsx:68 — minor — ResizeObserver는 처음 그릴 때 있던 칸만 observe하고 MutationObserver는 childList를 보지 않아, 마운트 뒤 칸이 추가·교체되면 알약이 따라가지 않는다(현재 호출처는 모두 정적 탭이라 영향 없음) — 실패 시나리오: TabsList(pill)가 먼저 그려지고 지금 탭 트리거가 데이터 도착 후 삽입되면 attribute 변경이 없어 알약이 폭 0·left 0에 남고, 그 뒤 글꼴로 폭이 바뀌어도 새 칸은 observe되지 않아 바로 따라가지 않음
web/src/components/SlidingPill.tsx:64 — minor — ResizeObserver 콜백에서 widthsOf()를 비교·대입으로 두 번 불러 모든 칸의 offsetWidth를 두 번 읽는다. 한 번 읽어 변수에 담으면 된다 — 실패 시나리오: 기능 실패는 없고 글꼴 도착 등 리사이즈마다 layout 강제 읽기가 두 배로 일어나는 불필요한 비용
판정: approve 가능
