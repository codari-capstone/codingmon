web/src/components/ui/tooltip.tsx:30 — minor — openBeforePress ref와 pointerleave/pointercancel/contextmenu 세 정리 핸들러는 Radix Trigger가 pointerdown에서 닫는 것을 우회하기 위한 장치인데, Radix는 onClick과 똑같이 onPointerDown도 composeEventHandlers로 합쳐 defaultPrevented면 자기 닫기를 건너뛴다. onPointerDown에서 preventDefault만 하면 click 시점의 open이 누르기 전 상태가 되어 ref·detail 분기·세 정리 핸들러 없이 setOpen(!open)으로 끝나고, openOnClick이 아닐 때도 매 Tooltip에 붙는 네 핸들러를 없앨 수 있다(아예 토글형 도움말이면 Radix가 권하는 Popover가 더 맞다) — 실패 시나리오: click 없이 끝나는 누르기 경로가 하나라도 빠지면(예: 터치 암묵 캡처로 pointerleave가 pointerup 뒤 buttons 0으로만 오는 경우) ref가 남아, 다음 pointerdown 없는 detail≥1 클릭이 실제 상태가 아닌 묵은 값으로 토글된다. 현재 구조는 이런 경로를 하나씩 열거해야 유지된다.

web/src/features/ai/CodeReviewPanel.tsx:73 — minor — after:-inset-3.5(14px)로 넓힌 누르기 범위가 dt–dd 간격 gap-1.5(6px)보다 커서, 포지션된 pseudo가 아래 dd 값 글자의 윗부분 약 8px와 왼쪽 라벨 끝 8px 위에 겹쳐 그려진다 — 실패 시나리오: 사용자가 "O(n^2)" 값 윗부분을 눌러 글자를 선택·복사하려 하거나 "시간" 라벨 끝을 누르면 값 대신 "?"가 눌려 설명 말풍선이 열리고 닫힌다.

판정: approve 가능
