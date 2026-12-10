Finishing up: I've verified the diff against the head and base code, the OpenAPI schema, the MSW handler, and the backend repository query. Writing the findings now.

web/src/features/admin/AdminDashboardPage.tsx:82 — minor — `needsCancel.isPending`일 때 카드 줄 전체를 `invisible`로 두어, 결제 수 요청이 끝나기 전에는 이미 받은 신고 수와 '신고 처리하러 가기' 버튼까지 안 보이며 타임아웃·대체 표시가 없다 — 실패 시나리오: /api/admin/users 응답이 매달리거나(또는 500 뒤 retry 1초 동안) 신고 조회는 성공해도 아래 '최근 신고' 표만 보이고 처리할 신고 카드와 버튼은 빈 자리로 남는다

web/src/features/admin/AdminMembersPage.tsx:154 — minor — 칩의 'N명'이 `data.counts.all`인데 계약·서버(AdminUserRepository.list)상 counts는 keyword를 반영하므로, 검색 중에는 전체 대상 수가 아니라 검색어에 맞는 수가 '취소·확인이 필요한 결제만 · N명'으로 보인다 — 실패 시나리오: 필터로 들어와 대상 3명이 보이는 상태에서 검색어 'zzz'를 치면 칩이 '· 0명'으로 바뀌고 빈 안내는 '조건에 맞는 회원이 없어요'라 대상이 없는 것처럼 읽힌다

판정: approve 가능
