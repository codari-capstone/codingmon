web/src/features/ai/CodeReviewPanel.tsx:68 — minor — "?" 도움말이 Radix Tooltip(호버·키보드 포커스)에만 달려 있고 버튼 자체에는 동작이 없다. tooltip.tsx:5 주석대로 터치에서는 뜨지 않으므로 모바일에서는 눌러도 무반응인 16px(size-4) 버튼이 되고, "의도한 시간(추정)"의 "문제에 적힌 값은 아니에요"라는 계약 설명이 터치 사용자에게는 닿지 않는다 — 실패 시나리오: 모바일에서 결과 화면을 열어 복잡도 칸의 "?"를 탭하면 pointerdown 뒤 포커스가 와 Radix가 열지 않고 click은 닫기만 하여 아무 설명도 보이지 않는다
판정: approve 가능
