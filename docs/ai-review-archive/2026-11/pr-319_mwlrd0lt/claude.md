분석을 마쳤고 결과를 정리합니다.

web/src/features/admin/MemberActions.tsx:183 — minor — 정지 모달 안에서 실패(예: 5xx)한 뒤 '취소'로 닫으면 `act`가 reset되지 않아 같은 오류가 버튼 아래 `role="alert"`로 다시 나타나 재낭독되고 다음 동작 전까지 남는다 — 실패 시나리오: 정지하기 → 서버 500 → 모달에 오류 표시 → 취소 클릭 → 모달 밖에 "서버 오류" 알림이 새로 뜬 것처럼 보이고 사라지지 않음
web/src/features/admin/MemberActions.tsx:114 — minor — `new Date(user.suspendedAt).getTime()`이 NaN이면 `waitMs`가 NaN이 되어 안내문이 "NaN시간 남음"으로 그려진다. 부모(AdminMemberDetailPage의 `format`)는 같은 값을 '—'로 막는데 여기만 빠졌다 — 실패 시나리오: 서버가 파싱 불가한 `suspendedAt`을 주면 배너 시각은 '—'인데 버튼 안내는 "강제 탈퇴는 정지 24시간 뒤에 할 수 있어요 · NaN시간 남음"
web/src/features/admin/MemberActions.tsx:90 — minor — 정지·해제 뒤 `[ADMIN_USERS_KEY]` 전체를 무효화해 바뀌지 않는 제출 목록(부모의 1페이지 + MemberSubmissions의 현재 페이지)과 푼 문제까지 활성 쿼리 3~4개를 다시 받는다. 상세 키와 `'list'` 접두만 무효화하면 충분하다 — 실패 시나리오: 제출 5페이지를 보던 중 정지 해제 → 상세·제출 1페이지·제출 5페이지·푼 문제 네 요청이 동시에 나가고 표가 opacity-60으로 깜빡임
web/src/features/admin/AdminMemberDetailPage.test.tsx:144 — minor — `reportsSent()`는 시드 뒤에 추가된 신고만 돌려주는데 이 테스트는 신고를 보내지 않으므로 길이 0은 DELETE 목이 신고자 칸을 비우든 말든 항상 참이다. 주석("보낸 신고는 남고 신고자 칸만 빈다")이 검증하는 것이 없다 — 실패 시나리오: 목의 `mockReports.map(... reporterId: null ...)` 줄을 지워도 이 테스트는 통과함
판정: approve 가능
