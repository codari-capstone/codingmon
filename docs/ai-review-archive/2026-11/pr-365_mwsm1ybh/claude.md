web/src/features/admin/AdminMembersPage.tsx:261 — minor — 마감일 칸이 가입일 전용 이름의 `formatJoinedOn`(labels.ts:169)을 그대로 쓴다. KST 날짜 포맷터를 중립 이름으로 빼 두 칸이 공유하는 편이 맞다 — 실패 시나리오: 나중에 가입일 칸만을 위해 `formatJoinedOn`의 null·비정상 값 표기를 바꾸면 마감일 칸 표기까지 같이 바뀐다
web/src/features/admin/AdminDashboardPage.tsx:62 — minor — 결제 카드 수를 받기 전에는 신고 카드가 전체 폭이다가 응답이 1 이상이면 3fr/2fr 그리드로 바뀌고 카드가 스켈레톤 없이 끼어들어 화면이 뛴다 — 실패 시나리오: 대시보드를 연 직후 '신고 처리하러 가기'를 누르려는 순간 카드가 나타나 버튼 위치가 옮겨져 잘못 누른다
판정: approve 가능
