코드 확인을 마쳤고 결과를 정리한다.

web/src/features/admin/MemberActions.tsx:82 — minor — 강제 탈퇴 성공 시 아직 마운트된 상세 화면의 detail·solved·submissions 쿼리를 removeQueries로 지운 뒤 navigate하므로, 목록 청크를 받는 동안 상세가 다시 렌더되면 useQuery가 지워진 쿼리를 새로 만들어 지운 회원을 다시 GET(404)한다. navigate가 끝난 뒤 지우거나 순서를 바꾸면 없어진다 — 실패 시나리오: 주소로 /admin/members/3을 바로 열어 목록 청크가 없는 상태에서 강제 탈퇴 → 목록이 뜨기 전까지 스켈레톤/'회원을 찾을 수 없어요'가 잠깐 보이고 404 요청 3개가 나간다
web/src/features/admin/MemberActions.tsx:240 — minor — 처리 중 '정지하기'를 disabled로 두어, PR 자신이 피하려는 Chrome focus fixup이 창 안에서는 그대로 일어난다. 성공하면 Modal의 onCloseAutoFocus가 복구하지만 실패하면 창은 열린 채 포커스가 body에 남는다 — 실패 시나리오: 키보드로 '정지하기' 누름 → 서버 500 → 창에 오류가 남는데 포커스는 창 안 어디에도 없어 Tab을 한 번 더 눌러야 Radix가 되돌린다
web/src/features/admin/MemberActions.tsx:90 — minor — 정지·해제 뒤 ADMIN_USERS_KEY 전체를 무효화해 바뀌지 않는 푼 문제·제출 목록(1페이지, 보고 있는 페이지)까지 다시 받는다. detail 키만 exact로 무효화하고 list는 별도로 하면 된다 — 실패 시나리오: 제출 92개 회원을 정지 → 상세 1건이면 될 것을 solved·submissions까지 3~4개 GET이 함께 나가고, 그중 하나의 401·500이 별도 오류 상태를 만든다
web/src/features/admin/AdminMemberDetailPage.tsx:109 — minor — 24시간 경과 판정이 배너(withdrawable)와 MemberActions(canWithdraw, 111행)에 두 벌로 있다. 한 곳에서 계산해 넘기면 한쪽만 고쳐지는 날이 없다 — 실패 시나리오: WITHDRAW_AFTER_MS 비교를 한쪽만 >= 에서 > 로 바꾸면 배너는 '탈퇴할 수 있어요'인데 버튼은 꺼진 상태가 된다
판정: approve 가능
