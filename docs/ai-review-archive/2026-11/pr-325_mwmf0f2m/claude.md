MemberActions.tsx:233 — minor — [취소]에 `aria-disabled`만 주고 `aria-busy`나 시각 스타일이 없다. Button에는 `aria-disabled:` 변형이 없어 처리 중에도 보통 버튼처럼 보이고 클릭만 조용히 무시된다 — 실패 시나리오: 정지 요청이 느릴 때 관리자가 [취소]를 누르면 커서·색 변화 없이 아무 반응이 없어 화면이 멈춘 것으로 오해하고 반복 클릭한다
AdminMembersPage.tsx:95 — minor — 신고 탭에서 고친 '접수4' 낭독 문제(#315)가 회원 탭에는 그대로다. 라벨과 건수가 구분자 없이 붙어 접근 가능한 이름이 '전체21'이 된다 — 실패 시나리오: 화면 낭독기 사용자가 회원 목록 탭을 '전체21', '정상18'로 듣는다
AdminMemberDetailPage.tsx:101 — minor — 화면 전체를 대신하는 EmptyState(회원 없음)와 108행의 ErrorState에 `headingLevel={1}`이 없다. 신고 상세에서 고친 h1 누락(#315)과 같은 경우다 — 실패 시나리오: /admin/members/99999로 들어오면 페이지에 h1이 없어 낭독기 제목 탐색이 빈다
판정: approve 가능
