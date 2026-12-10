web/src/features/mypage/MyPage.tsx:217 — minor — `Stats`는 `aria-busy`·흐림 처리된 section 밖에 있어, 해를 바꾸는 동안 placeholder(이전 해) 데이터로 "N년 활동한 날" 카드가 바쁨 표시 없이 그대로 보인다 — 실패 시나리오: 2027년을 보던 사용자가 드롭다운에서 2026을 고르면 응답이 올 때까지 드롭다운은 2026, 바로 위 StatCard는 "2027년 활동한 날 N일"로 서로 다른 해를 가리키고, 화면 낭독기도 이 카드의 변경 대기를 알지 못한다.

판정: approve 가능
